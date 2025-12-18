
import { jsPDF } from "jspdf";
import { Group } from '../types';
import { CURRENCIES, CATEGORIES } from '../constants';

const formatCurrency = (amount: number, currencyCode: string) => {
  const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currency.code,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR');
};

// Helper para calcular saldos internamente para o relatório
const calculateBalances = (group: Group) => {
  const balances: Record<string, number> = {};
  group.members.forEach(m => balances[m.id] = 0);

  group.expenses.forEach(exp => {
    if (exp.status === 'PENDING') return;
    
    // Payer gets credit (+)
    if (balances[exp.paidBy] !== undefined) {
      balances[exp.paidBy] += exp.amount;
    }

    // Consumers get debit (-)
    exp.splits.forEach(split => {
      if (balances[split.memberId] !== undefined) {
        balances[split.memberId] -= split.amount;
      }
    });
  });

  return balances;
};

export const generateGroupPDF = async (group: Group, isDetailed: boolean) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 20;

  // Identificar Admin (Assumindo 'me' ou o primeiro membro como criador/admin local)
  const adminMember = group.members.find(m => m.id === 'me') || group.members[0];
  const adminName = adminMember ? adminMember.name : 'Administrador';

  // --- Helpers de Layout ---
  const checkPageBreak = (heightNeeded: number) => {
    if (y + heightNeeded > pageHeight - margin) {
      doc.addPage();
      y = 20;
    }
  };

  // --- 1. CABEÇALHO ---
  // Logo / Ícone (Círculo Laranja)
  doc.setFillColor(234, 88, 12); // Orange-600
  doc.circle(margin + 4, y - 2, 4, 'F');
  
  doc.setFontSize(20);
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.text("RachaTrip", margin + 12, y);

  // Data e Admin
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  const dateStr = new Date().toLocaleDateString('pt-BR');
  doc.text(`Emissão: ${dateStr}`, pageWidth - margin, y, { align: 'right' });
  doc.text(`Admin: ${adminName}`, pageWidth - margin, y + 4, { align: 'right' });
  
  y += 15;
  
  // Título do Evento
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 24, 2, 2, 'F');
  
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text(group.name, margin + 5, y + 10);
  
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.setFont("helvetica", "normal");
  const memberCount = group.members.length;
  doc.text(`${memberCount} participantes • Tipo: ${group.type}`, margin + 5, y + 18);

  y += 35;

  // --- 2. RESUMO EXECUTIVO (Dashboard) ---
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text("Resumo Executivo", margin, y);
  y += 8;

  const validExpenses = group.expenses.filter(e => e.type !== 'DEPOSIT' && e.type !== 'SETTLEMENT');
  const totalSpent = validExpenses.reduce((acc, e) => acc + e.amount, 0);
  const budget = group.budget || 0;

  // Container dos Cards
  // Se tiver orçamento, mostramos 3 colunas. Se não, 2.
  const cardWidth = (pageWidth - (margin * 2)) / (budget > 0 ? 3 : 2); 
  
  // Card 1: Total Gasto
  doc.setFillColor(255, 247, 237); // Orange-50
  doc.setDrawColor(253, 186, 116); // Orange-300
  doc.roundedRect(margin, y, cardWidth - 4, 20, 2, 2, 'FD');
  
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("TOTAL GASTO", margin + 4, y + 6);
  doc.setFontSize(12);
  doc.setTextColor(234, 88, 12); // Orange-600
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(totalSpent, group.defaultCurrencyCode), margin + 4, y + 14);

  let nextX = margin + cardWidth;

  // Card 2: Orçamento (Se definido)
  if (budget > 0) {
    doc.setFillColor(240, 253, 244); // Green-50
    doc.setDrawColor(134, 239, 172); // Green-300
    doc.roundedRect(nextX, y, cardWidth - 4, 20, 2, 2, 'FD');

    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("ORÇAMENTO DEFINIDO", nextX + 4, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(21, 128, 61); // Green-700
    doc.text(formatCurrency(budget, group.defaultCurrencyCode), nextX + 4, y + 14);
    
    nextX += cardWidth;
  }

  // Card 3: Saldo/Barra de Progresso (Se orçamento definido) ou Média (Se não)
  if (budget > 0) {
      const percentage = Math.min((totalSpent / budget), 1);
      const isOver = totalSpent > budget;
      const barColor = isOver ? [220, 38, 38] : [22, 163, 74]; // Red or Green
      
      doc.setFillColor(250, 250, 250);
      doc.setDrawColor(230, 230, 230);
      doc.roundedRect(nextX, y, cardWidth - 4, 20, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      const remaining = budget - totalSpent;
      doc.text(isOver ? "ESTOURADO" : "SALDO RESTANTE", nextX + 4, y + 6);
      
      doc.setFontSize(12);
      doc.setTextColor(barColor[0], barColor[1], barColor[2]);
      doc.text(formatCurrency(Math.abs(remaining), group.defaultCurrencyCode), nextX + 4, y + 14);

      // Barra de Progresso Visual
      const barY = y + 16;
      const barH = 2;
      const barFullW = cardWidth - 12;
      
      // Fundo da barra
      doc.setFillColor(230, 230, 230);
      doc.rect(nextX + 4, barY, barFullW, barH, 'F');
      
      // Preenchimento da barra
      doc.setFillColor(barColor[0], barColor[1], barColor[2]);
      doc.rect(nextX + 4, barY, barFullW * percentage, barH, 'F');
  } else {
      // Média por pessoa
      const perPerson = totalSpent / (group.members.length || 1);
      doc.setFillColor(243, 244, 246);
      doc.setDrawColor(209, 213, 219);
      doc.roundedRect(nextX, y, cardWidth - 4, 20, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text("POR PESSOA (MÉDIA)", nextX + 4, y + 6);
      doc.setFontSize(12);
      doc.setTextColor(55, 65, 81);
      doc.text(formatCurrency(perPerson, group.defaultCurrencyCode), nextX + 4, y + 14);
  }

  y += 30;

  // --- 3. POSIÇÃO FINANCEIRA (Quem deve pra quem) ---
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text("Posição Financeira", margin, y);
  y += 8;

  const balances = calculateBalances(group);
  const sortedMembers = Object.entries(balances).sort(([, a], [, b]) => b - a);

  // Header Tabela
  doc.setFillColor(50, 50, 50);
  doc.rect(margin, y, pageWidth - (margin * 2), 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text("PARTICIPANTE", margin + 4, y + 4.5);
  doc.text("SITUAÇÃO", pageWidth - margin - 35, y + 4.5);
  y += 7;

  // Linhas da Tabela
  doc.setFont("helvetica", "normal");
  sortedMembers.forEach(([memberId, amount], idx) => {
    checkPageBreak(10);
    const memberName = group.members.find(m => m.id === memberId)?.name || 'Desconhecido';
    
    // Zebra Stripe
    if (idx % 2 !== 0) {
        doc.setFillColor(248, 248, 248);
        doc.rect(margin, y, pageWidth - (margin * 2), 8, 'F');
    }

    doc.setTextColor(60, 60, 60);
    doc.text(memberName, margin + 4, y + 5);

    doc.setFont("helvetica", "bold");
    
    // Lógica Específica Admin vs Participantes
    if (memberId === 'me' || memberId === adminMember.id) {
        // Admin Logic
        if (amount < -0.01) {
             doc.setTextColor(220, 38, 38); // Red
             doc.text(`Em Custódia: ${formatCurrency(Math.abs(amount), group.defaultCurrencyCode)}`, pageWidth - margin - 35, y + 5);
        } else if (amount > 0.01) {
             doc.setTextColor(22, 163, 74); // Green
             doc.text(`A Receber: ${formatCurrency(amount, group.defaultCurrencyCode)}`, pageWidth - margin - 35, y + 5);
        } else {
             doc.setTextColor(150, 150, 150);
             doc.text("Quitado", pageWidth - margin - 35, y + 5);
        }
    } else {
        // Participant Logic
        if (amount > 0.01) {
            doc.setTextColor(22, 163, 74); // Green
            doc.text(`Crédito: ${formatCurrency(amount, group.defaultCurrencyCode)}`, pageWidth - margin - 35, y + 5);
        } else if (amount < -0.01) {
            doc.setTextColor(220, 38, 38); // Red
            doc.text(`Pendente: ${formatCurrency(Math.abs(amount), group.defaultCurrencyCode)}`, pageWidth - margin - 35, y + 5);
        } else {
            doc.setTextColor(150, 150, 150); // Gray
            doc.text("Quitado", pageWidth - margin - 35, y + 5);
        }
    }
    doc.setFont("helvetica", "normal");

    y += 8;
  });

  y += 15;

  // --- 4. EXTRATO DETALHADO ---
  if (isDetailed) {
    checkPageBreak(30);
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text("Extrato Detalhado", margin, y);
    y += 8;

    // Table Header
    doc.setFillColor(234, 88, 12); // Orange header
    doc.rect(margin, y, pageWidth - (margin * 2), 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    
    const col1 = margin + 2;  // Data
    const col2 = margin + 22; // Descrição
    const col3 = pageWidth - margin - 50; // Categoria
    const col4 = pageWidth - margin - 20; // Valor
    
    doc.text("DATA", col1, y + 4.5);
    doc.text("DESCRIÇÃO", col2, y + 4.5);
    doc.text("CATEGORIA", col3, y + 4.5);
    doc.text("VALOR", col4, y + 4.5, { align: 'right' });
    
    y += 7;
    
    const allExpenses = [...group.expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    allExpenses.forEach((exp, index) => {
      checkPageBreak(10);

      // Zebra striping
      if (index % 2 === 0) {
        doc.setFillColor(255, 247, 237); 
        doc.rect(margin, y, pageWidth - (margin * 2), 8, 'F');
      }

      const isDeposit = exp.type === 'DEPOSIT';
      
      doc.setTextColor(60, 60, 60);
      doc.text(formatDate(exp.date).substring(0, 5), col1, y + 5);
      
      let desc = exp.description;
      if (desc.length > 35) desc = desc.substring(0, 32) + '...';
      doc.text(desc, col2, y + 5);

      const catName = CATEGORIES.find(c => c.id === exp.category)?.name || (isDeposit ? 'Entrada' : 'Outros');
      doc.setFontSize(7);
      doc.setTextColor(100, 100, 100);
      doc.text(catName.toUpperCase(), col3, y + 5);

      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      if (isDeposit || exp.type === 'SETTLEMENT') {
        doc.setTextColor(22, 163, 74); // Green
        doc.text(`+ ${formatCurrency(exp.amount, exp.currencyCode)}`, col4, y + 5, { align: 'right' });
      } else {
        doc.setTextColor(0, 0, 0);
        doc.text(`- ${formatCurrency(exp.amount, exp.currencyCode)}`, col4, y + 5, { align: 'right' });
      }
      doc.setFont("helvetica", "normal");

      // Adicionar quem pagou pequeno abaixo
      doc.setFontSize(6);
      doc.setTextColor(150, 150, 150);
      const payerName = group.members.find(m => m.id === exp.paidBy)?.name.split(' ')[0] || 'Desc.';
      doc.text(`Pago por: ${payerName}`, col2, y + 8);
      
      y += 9;
    });
  }

  // Footer Global
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`RachaTrip • Página ${i} de ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  // --- 5. COMPARTILHAMENTO ---
  const pdfBlob = doc.output('blob');
  const filename = `Relatorio_${group.name.replace(/\s+/g, '_')}.pdf`;
  const file = new File([pdfBlob], filename, { type: 'application/pdf' });

  // Legenda WhatsApp Formatada
  const caption = 
`📊 *Relatório Financeiro - ${group.name}*

💰 *Orçamento:* ${budget > 0 ? formatCurrency(budget, group.defaultCurrencyCode) : 'Não definido'}
💸 *Total Gasto:* ${formatCurrency(totalSpent, group.defaultCurrencyCode)}
📉 *Situação:* ${budget > 0 ? (totalSpent > budget ? 'Fora da Meta 🚨' : 'Dentro da Meta ✅') : 'N/A'}

📄 Segue em anexo o PDF com todos os detalhes e comprovantes.
_Gerado via RachaTrip_`;

  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
          await navigator.share({
              files: [file],
              title: `Relatório ${group.name}`,
              text: caption
          });
      } catch (error) {
          console.warn('Compartilhamento cancelado, baixando arquivo...');
          doc.save(filename);
      }
  } else {
      // Fallback
      doc.save(filename);
      try {
        await navigator.clipboard.writeText(caption);
        alert('PDF Baixado! O resumo foi copiado para a área de transferência.');
      } catch (e) { /* ignore */ }
  }
};
