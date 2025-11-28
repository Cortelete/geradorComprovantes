import React, { useState, useMemo, useCallback } from 'react';
import { ReceiptData } from './types';
import ReceiptForm from './components/ReceiptForm';
import ReceiptPreview from './components/ReceiptPreview';
import { format } from 'date-fns';
import { GoogleGenAI, Type } from "@google/genai";


const initialData: ReceiptData = {
    studentName: '',
    courseName: '',
    totalValue: 0,
    discountPercentage: 0,
    discountValue: 0,
    discountType: 'percentage',
    downPayment: 0,
    installments: 0,
    paymentMethod: '',
    paymentDate: format(new Date(), 'yyyy-MM-dd'),
    companyFantasyName: '',
    companyLegalName: '',
    companyOwner: '',
    companyCnpj: '',
    isInstallmentPayment: false,
    installmentValue: 0,
    currentInstallmentNumber: 1,
    observations: '',
    receiptType: 'receipt',
    paymentInstructions: '',
    issueDate: format(new Date(), 'yyyy-MM-dd'),
    pixKeyType: '',
    pixKey: '',
};


const App: React.FC = () => {
    const [data, setData] = useState<ReceiptData>(initialData);
    const [pastedText, setPastedText] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    const [parsingError, setParsingError] = useState<string | null>(null);

    const recalculateDerivedValues = (updatedData: ReceiptData): ReceiptData => {
        const discountAmount = updatedData.discountType === 'percentage'
            ? updatedData.totalValue * (updatedData.discountPercentage / 100)
            : updatedData.discountValue;
        const discountedValue = updatedData.totalValue - discountAmount;
        const remainingAmount = discountedValue - updatedData.downPayment;

        if (updatedData.installments > 0) {
            updatedData.installmentValue = parseFloat((remainingAmount / updatedData.installments).toFixed(2));
        } else {
            updatedData.installmentValue = 0;
        }
        return updatedData;
    };

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;

        setData(prevData => {
            const newValues: Partial<ReceiptData> = {};
    
            if (type === 'checkbox') {
                newValues[name] = (e.target as HTMLInputElement).checked;
            } else {
                newValues[name] = type === 'number' ? (value === '' ? 0 : parseFloat(value)) : value;
            }
    
            let updatedData = { ...prevData, ...newValues };

            // When critical financial fields change, recalculate installment value.
            // But if the user is changing the installment value itself, don't recalculate it.
            if (name !== 'installmentValue') {
                updatedData = recalculateDerivedValues(updatedData);
            }
            
            return updatedData;
        });
    }, []);

    const handleDiscountTypeChange = useCallback((type: 'percentage' | 'fixed') => {
        setData(prevData => {
            const updates: Partial<ReceiptData> = { discountType: type };
            if (type === 'percentage') {
                updates.discountValue = 0;
            } else {
                updates.discountPercentage = 0;
            }
            const updatedData = { ...prevData, ...updates };
            return recalculateDerivedValues(updatedData);
        });
    }, []);
    
    const handleTypeChange = useCallback((type: 'receipt' | 'payment_request') => {
        setData(prevData => ({ ...prevData, receiptType: type }));
    }, []);

    const handleReset = useCallback(() => {
        setData(initialData);
        setPastedText('');
        setParsingError(null);
    }, []);

    const handleParseAndFill = useCallback(async () => {
        if (!pastedText.trim()) {
            setParsingError("Por favor, cole o texto do comprovante na área indicada.");
            return;
        }
        setIsParsing(true);
        setParsingError(null);

        try {
            if (!process.env.API_KEY) {
              throw new Error("A chave da API do Google não foi configurada.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const schema = {
              type: Type.OBJECT,
              properties: {
                studentName: { type: Type.STRING, description: "Nome completo do cliente." },
                courseName: { type: Type.STRING, description: "Nome do item ou serviço adquirido." },
                totalValue: { type: Type.NUMBER, description: "O valor original ou 'de' da compra, antes de descontos." },
                discountPercentage: { type: Type.NUMBER, description: "A porcentagem de desconto aplicada. Se não houver, deve ser 0." },
                downPayment: { type: Type.NUMBER, description: "O valor da entrada paga." },
                installments: { type: Type.INTEGER, description: "O número total de parcelas." },
                paymentMethod: { type: Type.STRING, description: "A forma de pagamento utilizada (ex: Pix, Cartão)." },
                paymentDate: { type: Type.STRING, description: "A data em que o pagamento foi realizado, no formato AAAA-MM-DD." },
                companyFantasyName: { type: Type.STRING, description: "O nome fantasia da empresa que emitiu o comprovante." },
                companyLegalName: { type: Type.STRING, description: "A razão social da empresa." },
                companyOwner: { type: Type.STRING, description: "O nome do proprietário da empresa (MEI)." },
                companyCnpj: { type: Type.STRING, description: "O CNPJ da empresa." },
              },
            };
            
            const prompt = `Analise o seguinte texto de um comprovante de pagamento e extraia as informações estruturadas de acordo com o schema JSON fornecido. Preencha todos os campos possíveis. Para a data, formate como AAAA-MM-DD.\n\nTexto:\n---\n${pastedText}\n---`;

            const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: {
                responseMimeType: "application/json",
                responseSchema: schema,
              },
            });

            const jsonText = response.text.trim();
            const parsedData = JSON.parse(jsonText);
            
            setData(prevData => ({ ...prevData, ...parsedData, discountType: 'percentage', discountValue: 0 }));
            setPastedText('');

        } catch (error) {
            console.error("Erro ao analisar com IA:", error);
            setParsingError("Não foi possível analisar o texto. Verifique o conteúdo e tente novamente.");
        } finally {
            setIsParsing(false);
        }
    }, [pastedText]);

    const calculatedValues = useMemo(() => {
        const discountAmount = data.discountType === 'percentage'
            ? data.totalValue * (data.discountPercentage / 100)
            : data.discountValue;
        const discountedValue = data.totalValue - discountAmount;
        
        // Used for the initial down payment receipt
        const remainingAmount = discountedValue - data.downPayment;

        // Calculated for installment receipts
        const totalPaidInInstallments = data.currentInstallmentNumber * data.installmentValue;
        const totalPaidToDate = data.downPayment + totalPaidInInstallments;
        const remainingAfterThisPayment = discountedValue - totalPaidToDate;

        return {
            discountedValue,
            remainingAmount, // Used for down payment receipt
            remainingAfterThisPayment, // Used for installment receipt
            totalPaidToDate, // New value to display on installment receipt
            hasDiscount: discountAmount > 0
        };
    }, [data]);
    
    return (
        <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8">
            <header className="text-center mb-10">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-500">
                    Gerador de Comprovante
                </h1>
                <p className="text-slate-400 mt-2">Crie comprovantes ou ordens de pagamento com facilidade.</p>
            </header>
            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                <ReceiptForm 
                    data={data} 
                    onChange={handleInputChange} 
                    onDiscountTypeChange={handleDiscountTypeChange}
                    onTypeChange={handleTypeChange}
                    onReset={handleReset}
                    pastedText={pastedText}
                    onPastedTextChange={setPastedText}
                    onParse={handleParseAndFill}
                    isParsing={isParsing}
                    parsingError={parsingError}
                />
                <ReceiptPreview data={data} calculated={calculatedValues} />
            </main>
             <footer className="text-center mt-12 text-slate-500 text-sm">
                <p>
                    Desenvolvido por Davi Cortelete -{' '}
                    <a 
                        href="https://www.instagram.com/InteligenciArte.IA" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-pink-400 hover:text-pink-300 transition-colors"
                    >
                        @InteligenciArte.IA
                    </a>
                </p>
            </footer>
        </div>
    );
};

export default App;