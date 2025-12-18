import { Expense } from '../types';

export interface TransactionActionHandlers {
  onSettle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
  onViewReceipt: (url: string) => void;
  onAttachReceipt: (id: string) => void;
}

export const TransactionActions = {
  /**
   * Gerencia as opções do menu de transação.
   * Centraliza a lógica de decisão baseada na ação selecionada.
   */
  handleOption: (
    action: 'pay' | 'receipt' | 'edit' | 'delete',
    expense: Expense,
    handlers: TransactionActionHandlers
  ) => {
    switch (action) {
      case 'pay':
        // Lógica: Quitar/Baixar
        if (expense.status === 'PENDING') {
          // Confirmação opcional para evitar cliques acidentais
          const confirmed = window.confirm("Confirmar o recebimento deste valor?");
          if (confirmed) {
            handlers.onSettle(expense.id);
          }
        }
        break;

      case 'receipt':
        // Lógica: Comprovante Inteligente
        if (expense.receiptImage) {
          // Se já tem, visualiza
          handlers.onViewReceipt(expense.receiptImage);
        } else {
          // Se não tem, aciona fluxo de anexo (FilePicker/Modal)
          handlers.onAttachReceipt(expense.id);
        }
        break;

      case 'edit':
        // Lógica: Editar
        handlers.onEdit(expense);
        break;

      case 'delete':
        // 1. Debug
        console.log(`DEBUG: Iniciando processo de exclusão para doc: ${expense.id}`);
        
        // 2. Pergunta confirmação (Window Confirm atua como o Dialog síncrono da Web)
        const confirm = window.confirm("Excluir Transação?\n\nEssa ação não pode ser desfeita.");

        // 3. Se confirmou, tenta deletar
        if (confirm) {
          try {
            handlers.onDelete(expense.id);
            // Feedback visual
            console.log("Transação excluída com sucesso!"); 
          } catch (e) {
            console.error(`ERRO AO EXCLUIR: ${e}`);
            alert(`Erro ao excluir: ${e}`);
          }
        }
        break;
    }
  }
};