import { Debt, Expense, SplitType } from '../types';

export class SettlementService {
  /**
   * Registra a quitação de uma dívida no sistema.
   * Transforma um objeto de dívida em uma transação do tipo 'SETTLEMENT'.
   */
  static payDebt(
    debt: Debt,
    receiptBase64?: string,
    description: string = 'Acerto de Contas'
  ): Expense {
    const settlement: Expense = {
      id: crypto.randomUUID(),
      description: `${description}: ${debt.from} -> ${debt.to}`,
      amount: debt.amount,
      currencyCode: debt.currencyCode,
      paidBy: debt.from, // Quem está pagando para quitar
      date: new Date().toISOString(),
      category: 'other',
      splitType: SplitType.EXACT,
      // O split vai para o 'credor' para que o saldo dele suba (ou a dívida do pagador desça no cálculo)
      splits: [{ memberId: debt.to, amount: debt.amount }],
      type: 'SETTLEMENT',
      status: 'CONFIRMED',
      receiptImage: receiptBase64,
      createdAt: Date.now()
    };

    return settlement;
  }
}