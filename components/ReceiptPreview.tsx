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

    const generatePlainTextReceipt = useCallback(() => {
        const observationsText = data.observations?.trim()
            ? `\n\n📝 Observações:\n${data.observations.trim()}`
            : '';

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
    }, [data, calculated]);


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
            
            const studentNameSanitized = data.studentName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            pdf.save(`comprovante_${studentNameSanitized || 'pagamento'}.pdf`);

        }).catch(err => {
            console.error("Erro ao gerar PDF:", err);
        }).finally(() => {
            setIsGeneratingPdf(false);
        });
    }, [data.studentName]);

    const renderDownPaymentReceipt = () => {
        const discountText = data.discountType === 'percentage' && data.discountPercentage > 0
            ? `Valor com ${data.discountPercentage}% OFF`
            : data.discountType === 'fixed' && data.discountValue > 0
            ? `Valor com ${formatCurrency(data.discountValue)} OFF`
            : 'Valor Final';

        return (
            <>
                <header className="text-center">
                    <h2 className="text-2xl font-bold text-pink-400">✨ COMPROVANTE DE PAGAMENTO - ENTRADA ✨</h2>
                    <p className="text-slate-400 mt-2">Olá, <span className="font-semibold text-slate-300">{data.studentName || "Cliente"}!</span></p>
                </header>

                <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                    <h3 className="font-semibold text-lg text-slate-300 mb-3">📄 Detalhes da Compra</h3>
                    <DetailItem label="Cliente" value={data.studentName || '-'} isBold />
                    <DetailItem label="Item Adquirido" value={data.courseName || '-'} isBold />
                    <hr className="border-slate-700 my-3"/>
                    <DetailItem label={discountText} value={formatCurrency(calculated.discountedValue)} isBold/>
                    {calculated.hasDiscount && (
                        <DetailItem label="Valor Original" value={ <del>{formatCurrency(data.totalValue)}</del> } />
                    )}
                    <DetailItem label="Forma de Pagamento" value={data.paymentMethod || '-'} />
                    <DetailItem label="Entrada Realizada" value={formatCurrency(data.downPayment)} />
                    <hr className="border-slate-700 my-3"/>
                    <DetailItem label="Valor Restante" value={formatCurrency(calculated.remainingAmount)} isBold />
                     <DetailItem 
                        label="Parcelamento Restante" 
                        value={data.installments > 0 ? `${data.installments}x de ${formatCurrency(data.installmentValue)}` : 'N/A'} 
                     />
                </div>
            </>
        );
    }

    const renderInstallmentReceipt = () => (
        <>
            <header className="text-center">
                <h2 className="text-2xl font-bold text-pink-400">✨ COMPROVANTE DE PAGAMENTO - PARCELA ✨</h2>
                <p className="text-slate-400 mt-2">Olá, <span className="font-semibold text-slate-300">{data.studentName || "Cliente"}!</span></p>
            </header>

            <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                <h3 className="font-semibold text-lg text-slate-300 mb-3">📄 Detalhes do Pagamento</h3>
                <DetailItem label="Cliente" value={data.studentName || '-'} isBold />
                <DetailItem label="Item Adquirido" value={data.courseName || '-'} isBold />
                 <DetailItem 
                    label="Parcela Paga" 
                    value={`${data.currentInstallmentNumber} de ${data.installments}`}
                    isBold
                 />
                <DetailItem label="Valor Pago (parcela)" value={formatCurrency(data.installmentValue)} isBold/>
                <DetailItem label="Forma de Pagamento" value={data.paymentMethod || '-'} />
                <hr className="border-slate-700 my-3"/>
                <DetailItem label="Total Pago até o Momento" value={formatCurrency(calculated.totalPaidToDate)} />
                <DetailItem label="Saldo Devedor Restante" value={formatCurrency(calculated.remainingAfterThisPayment)} isBold />
            </div>
        </>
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
                
                {data.isInstallmentPayment ? renderInstallmentReceipt() : renderDownPaymentReceipt()}

                 <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
                    <h3 className="font-semibold text-lg text-slate-300 mb-3">🧾 Dados da Empresa</h3>
                    <DetailItem label="Nome Fantasia" value={data.companyFantasyName} />
                    <DetailItem label="Razão Social" value={data.companyLegalName} />
                    <DetailItem label="MEI" value={data.companyOwner} />
                    <DetailItem label="CNPJ" value={data.companyCnpj} />
                </div>

                {renderObservations()}
                
                <div className="text-center bg-green-500/10 text-green-400 p-4 rounded-lg">
                    <p className="font-bold">✅ PAGAMENTO CONFIRMADO</p>
                    <p className="text-sm">Data do pagamento: <span className="font-semibold">{formatDate(data.paymentDate)}</span></p>
                </div>

                <div className="text-center text-slate-400 text-sm pt-4">
                    <p>Com carinho,</p>
                    <p className="font-bold text-slate-300">Equipe {data.companyFantasyName || 'da Empresa'}</p>
                    <p className="text-slate-500 text-xs mt-8">Desenvolvido por @InteligenciArte.IA</p>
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