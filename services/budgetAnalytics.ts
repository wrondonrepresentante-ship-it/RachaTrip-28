
export interface BudgetAnalysisResult {
  days: number;
  dailyAverage: number;
  projectedTotal: number;
  status: 'SAFE' | 'WARNING' | 'CRITICAL';
}

export class BudgetAnalytics {
  static calculate(totalSpent: number, budget: number, start: Date, end: Date): BudgetAnalysisResult {
    // Calcular diferença em dias (mínimo 1 para evitar divisão por zero)
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    const days = diffDays > 0 ? diffDays : 1;

    // Média diária baseada no total gasto dividido pela duração total
    // (Poderia ser dias decorridos, mas seguindo a spec da tarefa: totalSpent / days)
    const dailyAverage = totalSpent / days;

    // Projeção simples (baseada na spec: dailyAverage * days)
    // Nota: Se dailyAverage = Total / Days, então Projected = Total. 
    // Para ser útil, assumimos que totalSpent é o atual e projetamos se o ritmo continuar.
    const projectedTotal = dailyAverage * days;

    let status: 'SAFE' | 'WARNING' | 'CRITICAL' = 'SAFE';

    if (budget > 0) {
      const percentage = (totalSpent / budget) * 100;
      if (percentage > 100) {
        status = 'CRITICAL';
      } else if (percentage >= 80) {
        status = 'WARNING';
      } else {
        status = 'SAFE';
      }
    }

    return {
      days,
      dailyAverage,
      projectedTotal,
      status
    };
  }
}