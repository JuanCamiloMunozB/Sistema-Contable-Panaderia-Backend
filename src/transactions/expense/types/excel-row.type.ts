export type ExcelRow = {
  date: string | Date; // Excel puede devolver string o Date
  value: number;
  additionalDetail?: string;
  personDocumentNumber?: string;
  personDocumentType?: string;
  personName?: string;
  expenseConceptCode: number;
  paymentMethodCode: number;
  paymentTypeCode: number;
};
