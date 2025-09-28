export type ExcelRow = Partial<{
  id: number;
  date: Date;
  person: {
    documentNumber: string;
    documentType: string;
    name: string;
  };
  expenseConcept: {
    code: string;
    name: string;
  };
  paymentMethod: {
    code: string;
    name: string;
  };
  paymentType: {
    code: string;
    name: string;
  };
  user: {
    id: number;
    name: string;
    lastName: string;
  };
  amount: number;
  additionalDetail: string;
}>;
