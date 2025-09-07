// -------- Função para pegar data local YYYY-MM-DD --------
function hojeFormatado() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

// -------- Troca de Abas --------
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.content').forEach(c => c.classList.add('hidden'));

        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.remove('hidden');
    });
});

// -------- Armazenamento --------
let itens = JSON.parse(localStorage.getItem('itens')) || {
    guarnicao: [], salada: [], proteina: [], carbo1: [], carbo2: [], leguminosa: []
};
let cardapios = JSON.parse(localStorage.getItem('cardapios')) || {};

// -------- Popular Selects --------
function atualizarSelects() {
    ["guarnicao", "salada", "proteina", "carbo1", "carbo2", "leguminosa"].forEach(cat => {
        const select = document.getElementById(cat);
        if (select) {
            select.innerHTML = itens[cat].map(i => `<option>${i}</option>`).join("");
        }
    });
}
atualizarSelects();

// -------- Cadastrar Itens --------
document.getElementById("adicionarItem").addEventListener("click", () => {
    const categoria = document.getElementById("categoria").value;
    const novoItem = document.getElementById("novoItem").value.trim();

    if (novoItem) {
        itens[categoria].push(novoItem);
        localStorage.setItem("itens", JSON.stringify(itens));
        atualizarSelects();
        mostrarItens();
        document.getElementById("novoItem").value = "";
    }
});

// -------- Mostrar Itens --------
function mostrarItens() {
    const lista = document.getElementById("listaItens");
    if (!lista) return;
    lista.innerHTML = "";
    for (const categoria in itens) {
        itens[categoria].forEach((item, index) => {
            const div = document.createElement("div");
            div.className = "card";
            div.innerHTML = `
                <span><b>${categoria}:</b> ${item}</span>
                <button onclick="removerItem('${categoria}', ${index})">❌</button>
            `;
            lista.appendChild(div);
        });
    }
}
mostrarItens();

function removerItem(categoria, index) {
    itens[categoria].splice(index, 1);
    localStorage.setItem("itens", JSON.stringify(itens));
    atualizarSelects();
    mostrarItens();
}

// -------- Salvar Cardápio --------
document.getElementById("formCardapio").addEventListener("submit", e => {
    e.preventDefault();
    const data = document.getElementById("dataCardapio").value;
    if (!data) return alert("Escolha uma data!");

    cardapios[data] = {
        guarnicao: document.getElementById("guarnicao").value,
        salada: document.getElementById("salada").value,
        proteina: document.getElementById("proteina").value,
        carbo1: document.getElementById("carbo1").value,
        carbo2: document.getElementById("carbo2").value,
        leguminosa: document.getElementById("leguminosa").value
    };

    localStorage.setItem("cardapios", JSON.stringify(cardapios));
    alert("Cardápio salvo!");
    mostrarCardapio();
});

// -------- Mostrar Cardápio --------
function mostrarCardapio() {
    const container = document.getElementById("cardapioDia");
    if (!container) return;
    container.innerHTML = "";

    const hoje = hojeFormatado();
    for (const data in cardapios) {
        const div = document.createElement("div");
        div.className = "card";
        if (data === hoje) div.classList.add("highlight");

        div.innerHTML = `
            <h3>${new Date(data).toLocaleDateString()}</h3>
            <p><b>🍛 Guarnição:</b> ${cardapios[data].guarnicao}</p>
            <p><b>🥗 Salada:</b> ${cardapios[data].salada}</p>
            <p><b>🥩 Proteína:</b> ${cardapios[data].proteina}</p>
            <p><b>🥔 Carboidrato 1:</b> ${cardapios[data].carbo1}</p>
            <p><b>🍝 Carboidrato 2:</b> ${cardapios[data].carbo2}</p>
            <p><b>🫘 Leguminosa:</b> ${cardapios[data].leguminosa}</p>
            <button onclick="apagarCardapio('${data}')" class="btn-delete">🗑️ Apagar</button>
        `;
        container.appendChild(div);
    }
}
mostrarCardapio();

// -------- Apagar Cardápio --------
function apagarCardapio(data) {
    if (!cardapios[data]) return alert("Não existe cardápio para esta data!");
    if (!confirm(`Deseja realmente apagar o cardápio de ${new Date(data).toLocaleDateString()}?`)) return;

    delete cardapios[data];
    localStorage.setItem("cardapios", JSON.stringify(cardapios));
    alert("Cardápio apagado!");
    mostrarCardapio();
}

// -------- Gerar PDF do Dia --------
document.getElementById("gerarPDFDia")?.addEventListener("click", () => {
    const data = (document.getElementById("dataPDF")?.value || "").trim();
    if (!data) return alert("Selecione uma data!");
    gerarPDFDia(data);
});

// -------- Gerar PDF do Mês --------
document.getElementById("gerarPDFMes")?.addEventListener("click", gerarPDFMes);

// -------- Função: PDF de um dia específico --------
function gerarPDFDia(data) {
    let conteudo = `
    <div style="text-align:center; margin-bottom:20px;">
      <h1 style="color:#2E7D32; margin:0;">Cardápio do Dia</h1>
      <p style="font-size:14px; color:#555;">Data: ${new Date(data).toLocaleDateString()}</p>
      <hr style="margin:10px 0; border:none; border-top:2px solid #4CAF50;">
    </div>
  `;

    if (cardapios[data]) {
        const c = cardapios[data];
        conteudo += `
      <div style="font-family:Arial, sans-serif; font-size:14px; line-height:1.6; margin:0 20px;">
        <p><b>🍛 Guarnição:</b> ${c.guarnicao || "-"}</p>
        <p><b>🥗 Salada:</b> ${c.salada || "-"}</p>
        <p><b>🥩 Proteína:</b> ${c.proteina || "-"}</p>
        <p><b>🥔 Carboidrato 1:</b> ${c.carbo1 || "-"}</p>
        <p><b>🍝 Carboidrato 2:</b> ${c.carbo2 || "-"}</p>
        <p><b>🫘 Leguminosa:</b> ${c.leguminosa || "-"}</p>
      </div>
    `;
    } else {
        conteudo += `<p style="text-align:center; color:#e74c3c;">Nenhum cardápio lançado para este dia.</p>`;
    }

    conteudo += `
    <div style="margin-top:40px; font-size:12px; color:#777; text-align:center;">
      <hr style="margin:10px 0; border:none; border-top:1px solid #aaa;">
      <p>Nutricionista Responsável: _________________________</p>
      <p>&copy; 2025 Meu Site. Todos os direitos reservados.</p>
    </div>
  `;

    html2pdf().set({
        margin: 10,
        filename: `Cardapio_${data}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
    }).from(conteudo).save();
}

// -------- Função: PDF do mês (todos os dias salvos) --------
function gerarPDFMes() {
    let conteudo = `
    <div style="text-align:center; margin-bottom:20px;">
      <h1 style="color:#2E7D32; margin:0;">Cardápio Mensal</h1>
      <p style="font-size:14px; color:#555;">Gerado em: ${new Date().toLocaleDateString()}</p>
      <hr style="margin:10px 0; border:none; border-top:2px solid #4CAF50;">
    </div>
  `;

    const datas = Object.keys(cardapios).sort();

    if (datas.length === 0) {
        conteudo += `<p style="text-align:center; color:#e74c3c;">Nenhum cardápio lançado.</p>`;
    } else {
        datas.forEach(data => {
            const c = cardapios[data];
            conteudo += `
        <div style="margin:20px; padding:12px; border:1px solid #ddd; border-radius:8px;">
          <h3 style="color:#388E3C; margin:0 0 8px 0;">📅 ${new Date(data).toLocaleDateString()}</h3>
          <p><b>🍛 Guarnição:</b> ${c.guarnicao || "-"}</p>
          <p><b>🥗 Salada:</b> ${c.salada || "-"}</p>
          <p><b>🥩 Proteína:</b> ${c.proteina || "-"}</p>
          <p><b>🥔 Carboidrato 1:</b> ${c.carbo1 || "-"}</p>
          <p><b>🍝 Carboidrato 2:</b> ${c.carbo2 || "-"}</p>
          <p><b>🫘 Leguminosa:</b> ${c.leguminosa || "-"}</p>
        </div>
      `;
        });
    }

    conteudo += `
    <div style="margin-top:40px; font-size:12px; color:#777; text-align:center;">
      <hr style="margin:10px 0; border:none; border-top:1px solid #aaa;">
      <p>Nutricionista Responsável: _________________________</p>
      <p>&copy; 2025 Meu Site. Todos os direitos reservados.</p>
    </div>
  `;

    html2pdf().set({
        margin: 10,
        filename: `Cardapio_Mensal.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
    }).from(conteudo).save();
}
