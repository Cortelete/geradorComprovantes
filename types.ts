export interface ReceiptData {
    studentName: string;
    courseName: string;
    totalValue: number;
    discountPercentage: number;
    discountValue: number;
    discountType: 'percentage' | 'fixed';
    downPayment: number;
    installments: number;
    paymentMethod: string;
    paymentDate: string;
    companyFantasyName: string;
    companyLegalName: string;
    companyOwner: string;
    companyCnpj: string;
    
    // New fields
    isInstallmentPayment: boolean;
    installmentValue: number;
    currentInstallmentNumber: number;

    // Added field
    observations: string;
    
    // Payment Request mode fields
    receiptType: 'receipt' | 'payment_request';
    paymentInstructions: string;
    
    // New additions for Payment Request v2
    issueDate: string;
    pixKeyType: string;
    pixKey: string;
}