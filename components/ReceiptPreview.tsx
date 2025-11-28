import React, { useState, useCallback } from 'react';
import { ReceiptData } from '../types';
import Button from './ui/Button';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ReceiptPreviewProps {
    data: ReceiptData;
    calculated: {
        discountedValue: number;
        remainingAmount: number;
        remainingAfterThisPayment: number;
        totalPaidToDate: number;
        hasDiscount: boolean;
    }
}

const pixLabelMap: Record<string, string> = {
    cpf: 'CPF',
    cnpj: 'CNPJ',
    email: 'E-mail',
    phone: 'Telefone',
    random: 'Chave Aleatória',
    other: 'Chave Pix'
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const formatDate = (dateString: string) => {
    try {
        if (!dateString) return 'Data não informada';
        const date = new Date(dateString + 'T00:00:00'); // Ensure it's parsed as local time
        return format(date, 'dd/MM/yyyy');
    } catch (error) {
        return 'Data inválida';
    }
};

const DetailItem: React.FC<{ label: string; value: React.ReactNode; isBold?: boolean }> = ({ label, value, isBold }) => (
    <div className="flex justify-between items-start text-sm sm:text-base">
        <span className="text-slate-400">{label}:</span>
        <span className={`${isBold ? 'font-bold text-slate-100' : 'text-slate-200'} text-right`}>{value}</span>
    </div>
);

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ data, calculated }) => {
    const [copyStatus, setCopyStatus] = useState('Copiar Texto');
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const isRequest = data.receiptType === 'payment_request';

    const generatePlainTextReceipt = useCallback(() => {
        const observationsText = data.observations?.trim()
            ? `\n\n📝 Observações:\n${data.observations.trim()}`
            : '';
        
        const pixText = data.pixKeyType && data.pixKey ? `\n\n💠 PIX (${pixLabelMap[data.pixKeyType] || 'Chave'}): ${data.pixKey}` : '';
        const paymentInstructionsText = isRequest && data.paymentInstructions?.trim()
            ? `\n\n💳 OUTROS DADOS:\n${data.paymentInstructions.trim()}`
            : '';

        // --- PAYMENT REQUEST LOGIC ---
        if (isRequest) {
            const dueDate = formatDate(data.paymentDate);
            const issueDate = formatDate(data.issueDate);
            
            if (data.isInstallmentPayment) {
                 return `
📄 ORDEM DE PAGAMENTO - PARCELA

Olá, ${data.studentName}!
Segue a ordem de pagamento referente à parcela ${data.currentInstallmentNumber}/${data.installments} da sua compra na ${data.companyFantasyName}.

🧾 Detalhes do Pagamento:
🔹 Item: ${data.courseName}
🔹 Parcela: ${data.currentInstallmentNumber} de ${data.installments}
🔹 Valor a Pagar: ${formatCurrency(data.installmentValue)}
🗓️ Emissão: ${issueDate}
🗓️ Vencimento: ${dueDate}
${pixText}${paymentInstructionsText}

⚠️ Favor enviar comprovante após pagamento.

🧾 Emissor:
${data.companyFantasyName}
CNPJ: ${data.companyCnpj}
${observationsText}

---
Gerado por @InteligenciArte.IA
                `.trim();
            }

            // Down Payment / Full Request
            let discountClause = '';
            if (data.discountType === 'percentage' && data.discountPercentage > 0) {
                discountClause = ` (desc. ${data.discountPercentage}%)`;
            } else if (data.discountType === 'fixed' && data.discountValue > 0) {
                discountClause = ` (desc. ${formatCurrency(data.discountValue)})`;
            }

            return `
📄 ORDEM DE PAGAMENTO - ENTRADA

Olá, ${data.studentName}!
Para confirmar sua compra de "${data.courseName}", segue os dados para o pagamento da entrada.

🧾 Detalhes do Pedido:
🔹 Valor Total: ${formatCurrency(calculated.discountedValue)}${discountClause}
🔹 Valor da Entrada (A Pagar): ${formatCurrency(data.downPayment)}
🔹 Restante: ${formatCurrency(calculated.remainingAmount)} (${data.installments}x de ${formatCurrency(data.installmentValue)})
🗓️ Emissão: ${issueDate}
🗓️ Vencimento: ${dueDate}
${pixText}${paymentInstructionsText}

⚠️ Aguardamos seu pagamento para confirmação.

🧾 Emissor:
${data.companyFantasyName}
CNPJ: ${data.companyCnpj}
${observationsText}

---
Gerado por @InteligenciArte.IA
            `.trim();
        }

        // --- RECEIPT LOGIC (EXISTING) ---
        if (data.isInstallmentPayment) {
            return `
📌 COMPROVANTE DE PAGAMENTO - PARCELA

Olá, ${data.studentName}! 💖
Confirmamos o recebimento do pagamento da parcela ${data.currentInstallmentNumber}/${data.installments} referente à sua compra na ${data.companyFantasyName}.

📄 Detalhes do Pagamento:
🔹 Cliente: ${data.studentName}
🔹 Item adquirido: ${data.courseName}
🔹 Parcela Paga: ${data.currentInstallmentNumber} de ${data.installments}
🔹 Valor da Parcela: ${formatCurrency(data.installmentValue)}
🔹 Forma de pagamento: ${data.paymentMethod}
🔹 Total pago até o momento: ${formatCurrency(calculated.totalPaidToDate)}
🔹 Saldo devedor restante: ${formatCurrency(calculated.remainingAfterThisPayment)}${observationsText}

🧾 Dados da Empresa:
Nome Fantasia: ${data.companyFantasyName}
Razão Social: ${data.companyLegalName}
MEI: ${data.companyOwner}
CNPJ: ${data.companyCnpj}

🗓️ Data do pagamento: ${formatDate(data.paymentDate)}

✅ Pagamento confirmado!
Agradecemos por manter seus pagamentos em dia.

Com carinho,
Equipe ${data.companyFantasyName} ✨

---
Comprovante gerado por @InteligenciArte.IA
            `.trim();
        }

        let discountClause = '';
        if (data.discountType === 'percentage' && data.discountPercentage > 0) {
            discountClause = `com ${data.discountPercentage}% de desconto`;
        } else if (data.discountType === 'fixed' && data.discountValue > 0) {
            discountClause = `com ${formatCurrency(data.discountValue)} de desconto`;
        }

        const purchaseLine = discountClause
            ? `🔹 Valor total da compra (${discountClause}): ${formatCurrency(calculated.discountedValue)} (de ${formatCurrency(data.totalValue)})`
            : `🔹 Valor total da compra: ${formatCurrency(calculated.discountedValue)}`;

        return `
📌 COMPROVANTE DE PAGAMENTO - ENTRADA

Olá, ${data.studentName}! 💖
Confirmamos o recebimento da entrada da sua compra na ${data.companyFantasyName}. Parabéns pela aquisição! ✨

📄 Detalhes da Compra:
🔹 Cliente: ${data.studentName}
🔹 Item adquirido: ${data.courseName}
${purchaseLine}
🔹 Forma de pagamento: ${data.paymentMethod}
🔹 Pagamento realizado: Entrada de ${formatCurrency(data.downPayment)}
🔹 Valor restante: ${formatCurrency(calculated.remainingAmount)}
🔹 Parcelamento restante: ${data.installments}x de ${formatCurrency(data.installmentValue)}${observationsText}

🧾 Dados da Empresa:
Nome Fantasia: ${data.companyFantasyName}
Razão Social: ${data.companyLegalName}
MEI: ${data.companyOwner}
CNPJ: ${data.companyCnpj}

🗓️ Data do pagamento: ${formatDate(data.paymentDate)}

✅ Pagamento confirmado!
Em breve, entraremos em contato com as próximas instruções.

Com carinho,
Equipe ${data.companyFantasyName} ✨

---
Comprovante gerado por @InteligenciArte.IA
        `.trim();
    }, [data, calculated, isRequest]);


    const handleCopy = useCallback(() => {
        const textToCopy = generatePlainTextReceipt();
        navigator.clipboard.writeText(textToCopy).then(() => {
            setCopyStatus('Copiado!');
            setTimeout(() => setCopyStatus('Copiar Texto'), 2000);
        }, () => {
            setCopyStatus('Falhou!');
            setTimeout(() => setCopyStatus('Copiar Texto'), 2000);
        });
    }, [generatePlainTextReceipt]);

    const handleGeneratePdf = useCallback(() => {
        const receiptElement = document.getElementById('receipt-content');
        if (!receiptElement) {
            console.error("Elemento do comprovante não encontrado");
            return;
        }

        setIsGeneratingPdf(true);

        html2canvas(receiptElement, {
            backgroundColor: '#1e293b', // bg-slate-800
            scale: 2.5, // Higher scale for better PDF quality
            useCORS: true,
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            
            const pdfWidth = canvas.width * 0.75;
            const pdfHeight = canvas.height * 0.75;

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: [pdfWidth, pdfHeight]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            
            const prefix = isRequest ? 'cobranca' : 'comprovante';
            const studentNameSanitized = data.studentName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            pdf.save(`${prefix}_${studentNameSanitized || 'pagamento'}.pdf`);

        }).catch(err => {
            console.error("Erro ao gerar PDF:", err);
        }).finally(() => {
            setIsGeneratingPdf(false);
        });
    }, [data.studentName, isRequest]);

    const renderHeader = (title: string, subtitle: string, titleColor: string = "text-pink-400") => (
        <header className="text-center">
            <h2 className={`text-2xl font-bold ${titleColor}`}>{title}</h2>
            <p className="text-slate-400 mt-2">{subtitle} <span className="font-semibold text-slate-300">{data.studentName || "Cliente"}!</span></p>
        </header>
    );

    const renderPixInfo = () => {
        if (!data.pixKeyType || !data.pixKey) return null;
        const label = pixLabelMap[data.pixKeyType] || 'Chave Pix';
        return (
             <div className="mt-3 p-3 bg-slate-800 rounded border border-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                     <div className="text-blue-400">
                        {/* Pix Icon SVG */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M4.913 6.942l4.28 4.28 2.14-2.14-4.28-4.28a.856.856 0 0 0-1.21 0l-.93.93zm-2.14 2.14l4.28 4.28 2.14-2.14-4.28-4.28-.93-.93a.856.856 0 0 0 0 1.21l-1.21 1.86zm16.314-1.21l-4.28 4.28-2.14-2.14 4.28-4.28.93.93a.856.856 0 0 1 0 1.21zm2.14 2.14l-4.28 4.28-2.14-2.14 4.28-4.28 1.21-1.21a.856.856 0 0 1 1.21 0l-.28.57zM12 14.73l-2.14-2.14-4.28 4.28.93.93a.856.856 0 0 0 1.21 0l4.28-4.28zm0 0l2.14-2.14 4.28 4.28-.93.93a.856.856 0 0 1-1.21 0l-4.28-4.28z" />
                        </svg>
                    </div>
                    <span className="text-slate-300 text-sm font-medium">{label}:</span>
                </div>
                <span className="font-mono text-slate-200 bg-slate-900 px-3 py-1 rounded select-all break-all text-center">{data.pixKey}</span>
             </div>
        );
    };

    const renderPaymentInstructions = () => {
        if (!isRequest) return null;
        
        const hasInstructions = !!data.paymentInstructions?.trim();
        const hasPix = !!(data.pixKeyType && data.pixKey);

        if (!hasInstructions && !hasPix) return null;

        return (
            <div className="space-y-3 p-4 bg-blue-900/20 border border-blue-800/50 rounded-lg">
                <h3 className="font-semibold text-lg text-blue-300 mb-2">💳 Dados para Pagamento</h3>
                {renderPixInfo()}
                {hasInstructions && (
                     <p className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed font-mono mt-2">{data.paymentInstructions}</p>
                )}
            </div>
        );
    };

    const renderDownPaymentContent = () => {
        const discountText = data.discountType === 'percentage' && data.discountPercentage > 0
            ? `Valor com ${data.discountPercentage}% OFF`
            : data.discountType === 'fixed' && data.discountValue > 0
            ? `Valor com ${formatCurrency(data.discountValue)} OFF`
            : 'Valor Final';

        return (
            <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                <h3 className="font-semibold text-lg text-slate-300 mb-3">📄 Detalhes da Compra</h3>
                <DetailItem label="Cliente" value={data.studentName || '-'} isBold />
                <DetailItem label="Item Adquirido" value={data.courseName || '-'} isBold />
                <hr className="border-slate-700 my-3"/>
                <DetailItem label={discountText} value={formatCurrency(calculated.discountedValue)} isBold/>
                {calculated.hasDiscount && (
                    <DetailItem label="Valor Original" value={ <del>{formatCurrency(data.totalValue)}</del> } />
                )}
                {isRequest ? (
                    <DetailItem label="Valor da Entrada (A Pagar)" value={formatCurrency(data.downPayment)} isBold />
                ) : (
                    <>
                        <DetailItem label="Forma de Pagamento" value={data.paymentMethod || '-'} />
                        <DetailItem label="Entrada Realizada" value={formatCurrency(data.downPayment)} />
                    </>
                )}
                <hr className="border-slate-700 my-3"/>
                <DetailItem label="Valor Restante" value={formatCurrency(calculated.remainingAmount)} isBold />
                 <DetailItem 
                    label="Parcelamento Restante" 
                    value={data.installments > 0 ? `${data.installments}x de ${formatCurrency(data.installmentValue)}` : 'N/A'} 
                 />
            </div>
        );
    }

    const renderInstallmentContent = () => (
        <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
            <h3 className="font-semibold text-lg text-slate-300 mb-3">📄 Detalhes do Pagamento</h3>
            <DetailItem label="Cliente" value={data.studentName || '-'} isBold />
            <DetailItem label="Item Adquirido" value={data.courseName || '-'} isBold />
             <DetailItem 
                label="Parcela Referente" 
                value={`${data.currentInstallmentNumber} de ${data.installments}`}
                isBold
             />
            <DetailItem label={isRequest ? "Valor a Pagar" : "Valor Pago (parcela)"} value={formatCurrency(data.installmentValue)} isBold/>
            {!isRequest && <DetailItem label="Forma de Pagamento" value={data.paymentMethod || '-'} />}
            
            <hr className="border-slate-700 my-3"/>
            {!isRequest && <DetailItem label="Total Pago até o Momento" value={formatCurrency(calculated.totalPaidToDate)} />}
            <DetailItem label="Saldo Devedor Restante" value={formatCurrency(calculated.remainingAfterThisPayment)} isBold />
        </div>
    );

    const renderObservations = () => {
        if (!data.observations?.trim()) return null;

        return (
            <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                <h3 className="font-semibold text-lg text-slate-300 mb-2">📝 Observações</h3>
                <p className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">{data.observations}</p>
            </div>
        );
    }

    return (
        <div className="bg-slate-800 p-6 sm:p-8 rounded-xl shadow-2xl relative">
            <div id="receipt-content" className="space-y-8 text-slate-200 bg-slate-800 p-8">
                
                {isRequest ? (
                    renderHeader(
                        data.isInstallmentPayment ? "📄 ORDEM DE PAGAMENTO" : "📄 DETALHES PARA PAGAMENTO",
                        "Olá,",
                        "text-blue-400"
                    )
                ) : (
                    renderHeader(
                        data.isInstallmentPayment ? "✨ COMPROVANTE DE PAGAMENTO - PARCELA ✨" : "✨ COMPROVANTE DE PAGAMENTO - ENTRADA ✨",
                        "Olá,"
                    )
                )}

                {isRequest && (
                    <div className="grid grid-cols-2 gap-4 mb-2">
                        <div className="bg-slate-900/30 p-2 rounded text-center">
                            <p className="text-xs text-slate-400 uppercase tracking-wide">Data de Emissão</p>
                            <p className="font-semibold text-slate-200">{formatDate(data.issueDate)}</p>
                        </div>
                        <div className="bg-blue-500/10 p-2 rounded border border-blue-500/20 text-center">
                            <p className="text-xs text-blue-300 uppercase tracking-wide">Vencimento</p>
                            <p className="font-semibold text-blue-100">{formatDate(data.paymentDate)}</p>
                        </div>
                    </div>
                )}

                {data.isInstallmentPayment ? renderInstallmentContent() : renderDownPaymentContent()}

                {renderPaymentInstructions()}

                 <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                    <h3 className="font-semibold text-lg text-slate-300 mb-3">🧾 Dados da Empresa</h3>
                    <DetailItem label="Nome Fantasia" value={data.companyFantasyName} />
                    <DetailItem label="Razão Social" value={data.companyLegalName} />
                    <DetailItem label="MEI" value={data.companyOwner} />
                    <DetailItem label="CNPJ" value={data.companyCnpj} />
                </div>

                {renderObservations()}
                
                {isRequest ? (
                    <div className="text-center bg-blue-500/10 text-blue-300 p-4 rounded-lg border border-blue-500/20">
                        <p className="font-bold">⚠️ AGUARDANDO PAGAMENTO</p>
                    </div>
                ) : (
                    <div className="text-center bg-green-500/10 text-green-400 p-4 rounded-lg">
                        <p className="font-bold">✅ PAGAMENTO CONFIRMADO</p>
                        <p className="text-sm">Data do pagamento: <span className="font-semibold">{formatDate(data.paymentDate)}</span></p>
                    </div>
                )}

                <div className="text-center text-slate-400 text-sm pt-4">
                    <p>Com carinho,</p>
                    <p className="font-bold text-slate-300">Equipe {data.companyFantasyName || 'da Empresa'}</p>
                    <p className="text-slate-500 text-xs mt-8">Gerado por @InteligenciArte.IA</p>
                </div>
                
                {/* Buffer to prevent PDF cutoff */}
                <div className="h-8"></div>
            </div>
             <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button onClick={handleCopy} fullWidth>
                    {copyStatus}
                </Button>
                <Button 
                    onClick={handleGeneratePdf} 
                    variant="secondary" 
                    isLoading={isGeneratingPdf}
                    fullWidth>
                    Baixar PDF
                </Button>
            </div>
        </div>
    );
};

export default ReceiptPreview;