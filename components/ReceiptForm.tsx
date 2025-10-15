import React from 'react';
import { ReceiptData } from '../types';
import Input from './ui/Input';
import Button from './ui/Button';

interface ReceiptFormProps {
    data: ReceiptData;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onDiscountTypeChange: (type: 'percentage' | 'fixed') => void;
    onReset: () => void;
    pastedText: string;
    onPastedTextChange: (value: string) => void;
    onParse: () => void;
    isParsing: boolean;
    parsingError: string | null;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h3 className="text-xl font-semibold text-pink-400 border-b-2 border-slate-700 pb-2 mb-6 flex items-center gap-3">
        {children}
    </h3>
);

const AiIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
    </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
);

const MoneyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414-.336.75-.75.75h-.75m0-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125-1.125h-14.25c-.621 0-1.125-.504-1.125-1.125V5.25c0-.621.504-1.125 1.125-1.125h3.375M3 18.75v-9.75a1.125 1.125 0 0 1 1.125-1.125h14.25c.621 0 1.125.504 1.125 1.125v9.75m-16.5 0a5.625 5.625 0 0 1 9 0m-9 0a5.625 5.625 0 0 0 9 0" />
    </svg>
);

const BuildingIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h6.375a.75.75 0 0 1 .75.75v3.375a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75V7.5a.75.75 0 0 1 .75-.75Zm0 9.75h6.375a.75.75 0 0 1 .75.75v3.375a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v-3.375a.75.75 0 0 1 .75-.75Z" />
    </svg>
);

const NoteIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
);


const ReceiptForm: React.FC<ReceiptFormProps> = ({ data, onChange, onDiscountTypeChange, onReset, pastedText, onPastedTextChange, onParse, isParsing, parsingError }) => {
    return (
        <div className="bg-slate-800 p-6 rounded-xl shadow-2xl h-fit">
            <div className="space-y-8">
                 <div>
                    <SectionTitle><AiIcon /> Preenchimento Automático com IA</SectionTitle>
                    <div className="space-y-4">
                       <textarea
                            placeholder="Cole aqui o texto do comprovante..."
                            className="w-full bg-slate-700/50 border border-slate-600 text-slate-200 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition duration-150 ease-in-out min-h-[120px]"
                            value={pastedText}
                            onChange={(e) => onPastedTextChange(e.target.value)}
                            aria-label="Texto do comprovante para preenchimento automático"
                            disabled={isParsing}
                        />
                         <Button onClick={onParse} fullWidth isLoading={isParsing}>
                            Analisar Texto e Preencher
                        </Button>
                        {parsingError && <p className="text-red-400 text-sm text-center mt-2">{parsingError}</p>}
                    </div>
                </div>

                <div>
                    <SectionTitle><UserIcon /> Cliente e Item/Serviço</SectionTitle>
                    <div className="grid grid-cols-1 gap-4">
                        <Input label="Nome do Cliente" name="studentName" value={data.studentName} onChange={onChange} />
                        <Input label="Item/Serviço Adquirido" name="courseName" value={data.courseName} onChange={onChange} />
                    </div>
                </div>

                <div>
                    <SectionTitle><MoneyIcon/> Detalhes do Pagamento</SectionTitle>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Valor Total da Compra (R$)" name="totalValue" type="number" step="0.01" value={data.totalValue} onChange={onChange} />
                            
                            <div className="flex items-end gap-2">
                                <div className="flex-grow">
                                    <Input
                                        label={data.discountType === 'percentage' ? 'Desconto (%)' : 'Desconto (R$)'}
                                        name={data.discountType === 'percentage' ? 'discountPercentage' : 'discountValue'}
                                        type="number"
                                        step={data.discountType === 'percentage' ? '1' : '0.01'}
                                        value={data.discountType === 'percentage' ? data.discountPercentage : data.discountValue}
                                        onChange={onChange}
                                    />
                                </div>
                                <div className="flex rounded-md shadow-sm bg-slate-700 p-1 mb-[1px]">
                                    <button
                                        type="button"
                                        onClick={() => onDiscountTypeChange('percentage')}
                                        aria-pressed={data.discountType === 'percentage'}
                                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 ${data.discountType === 'percentage' ? 'bg-pink-500 text-white' : 'text-slate-300 hover:bg-slate-600'}`}
                                    >
                                        %
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDiscountTypeChange('fixed')}
                                        aria-pressed={data.discountType === 'fixed'}
                                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 ${data.discountType === 'fixed' ? 'bg-pink-500 text-white' : 'text-slate-300 hover:bg-slate-600'}`}
                                    >
                                        R$
                                    </button>
                                </div>
                            </div>
                            
                             <Input label="Entrada (R$)" name="downPayment" type="number" step="0.01" value={data.downPayment} onChange={onChange} />
                            <Input label="Nº Total de Parcelas" name="installments" type="number" value={data.installments} onChange={onChange} />
                            <Input label="Valor de cada Parcela (R$)" name="installmentValue" type="number" step="0.01" value={data.installmentValue} onChange={onChange} />
                        </div>
                        
                        <div className="bg-slate-700/50 p-4 rounded-md">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isInstallmentPayment"
                                    checked={data.isInstallmentPayment}
                                    onChange={onChange}
                                    className="h-5 w-5 rounded border-slate-500 bg-slate-800 text-pink-500 focus:ring-pink-500"
                                />
                                <span className="text-slate-300 font-medium">Gerar comprovante de parcela (não de entrada)</span>
                            </label>
                            {data.isInstallmentPayment && (
                                <div className="mt-4 pl-1">
                                    <Input label="Nº da Parcela Paga" name="currentInstallmentNumber" type="number" value={data.currentInstallmentNumber} onChange={onChange} />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Forma de Pagamento" name="paymentMethod" value={data.paymentMethod} onChange={onChange} />
                            <Input label="Data do Pagamento" name="paymentDate" type="date" value={data.paymentDate} onChange={onChange} />
                        </div>
                    </div>
                </div>

                <div>
                    <SectionTitle><BuildingIcon /> Dados da Empresa</SectionTitle>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="Nome Fantasia" name="companyFantasyName" value={data.companyFantasyName} onChange={onChange} />
                        <Input label="CNPJ" name="companyCnpj" value={data.companyCnpj} onChange={onChange} />
                        <Input label="Razão Social" name="companyLegalName" value={data.companyLegalName} onChange={onChange} />
                        <Input label="Proprietário (MEI)" name="companyOwner" value={data.companyOwner} onChange={onChange} />
                    </div>
                </div>

                <div>
                    <SectionTitle><NoteIcon /> Observações</SectionTitle>
                    <textarea
                        name="observations"
                        value={data.observations}
                        onChange={onChange}
                        placeholder="Adicione notas, termos ou informações extras aqui..."
                        className="w-full bg-slate-700/50 border border-slate-600 text-slate-200 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition duration-150 ease-in-out min-h-[100px]"
                        aria-label="Observações Adicionais"
                    />
                </div>

                <div className="pt-4">
                    <Button onClick={onReset} fullWidth variant="secondary">
                        Resetar Formulário
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ReceiptForm;