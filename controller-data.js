// ============================================================
// controller.js — O Controlador do Caos
// Toda a lógica maluca dos três mini-jogos de data
// ============================================================

// ── Estado global da data ──────────────────────────────────
const dataSelecionada = { dia: null, mes: null, ano: null };

// ── Utilitários ────────────────────────────────────────────
function atualizarPreview() {
  const d = dataSelecionada;
  const preview = document.getElementById("preview-data");
  if (!preview) return;

  if (d.dia && d.mes && d.ano) {
    preview.textContent = `${String(d.dia).padStart(2, "0")}/${String(d.mes).padStart(2, "0")}/${d.ano}`;
    preview.classList.add("completo");
    document.getElementById("btn-salvar").disabled = false;
  } else {
    const partes = [
      d.dia ? String(d.dia).padStart(2, "0") : "DD",
      d.mes ? String(d.mes).padStart(2, "0") : "MM",
      d.ano ? String(d.ano) : "AAAA",
    ];
    preview.textContent = partes.join("/");
    preview.classList.remove("completo");
    document.getElementById("btn-salvar").disabled = true;
  }
}

function mostrarFeedback(msg, tipo = "info") {
  const el = document.getElementById("feedback");
  if (!el) return;
  el.textContent = msg;
  el.className = "feedback " + tipo;
  clearTimeout(el._timeout);
  el._timeout = setTimeout(() => {
    el.textContent = "";
    el.className = "feedback";
  }, 3500);
}

// ══════════════════════════════════════════════════════════
// JOGO 1 — DIA: Botão que foge do mouse
// ══════════════════════════════════════════════════════════
(function iniciarJogo1() {
  const container = document.getElementById("jogo-dia");
  if (!container) return;

  let diaAtual = 1;
  const btnDia = document.getElementById("btn-dia");
  const displayDia = document.getElementById("display-dia");

  function posicaoAleatoria() {
    const area = container.getBoundingClientRect();
    // Limita dentro do container (com margem para o botão)
    const maxX = container.offsetWidth - btnDia.offsetWidth - 10;
    const maxY = container.offsetHeight - btnDia.offsetHeight - 10;
    const x = Math.max(5, Math.floor(Math.random() * maxX));
    const y = Math.max(5, Math.floor(Math.random() * maxY));
    return { x, y };
  }

  function escapar() {
    const pos = posicaoAleatoria();
    btnDia.style.left = pos.x + "px";
    btnDia.style.top = pos.y + "px";
    // Muda o número do dia ao escapar (crueldade extra)
    diaAtual = Math.floor(Math.random() * 28) + 1;
    btnDia.textContent = `DIA ${diaAtual}`;
  }

  // Foge quando o mouse se aproxima
  btnDia.addEventListener("mouseover", escapar);
  btnDia.addEventListener("touchstart", escapar);

  // Só confirma se clicar (difícil, mas possível!)
  btnDia.addEventListener("click", (e) => {
    e.stopPropagation();
    dataSelecionada.dia = diaAtual;
    displayDia.textContent = `✓ Dia ${diaAtual} capturado!`;
    displayDia.classList.add("capturado");
    btnDia.style.pointerEvents = "none";
    btnDia.style.opacity = "0.4";
    mostrarFeedback(`Dia ${diaAtual} capturado! Ufa! 😤`, "sucesso");
    atualizarPreview();
  });

  // Posição inicial
  const posInicial = posicaoAleatoria();
  btnDia.style.left = posInicial.x + "px";
  btnDia.style.top = posInicial.y + "px";
})();

// ══════════════════════════════════════════════════════════
// JOGO 2 — MÊS: Slider invertido com labels trocados
// ══════════════════════════════════════════════════════════
(function iniciarJogo2() {
  const slider = document.getElementById("slider-mes");
  const displayMes = document.getElementById("display-mes");
  const btnConfirmarMes = document.getElementById("btn-confirmar-mes");
  if (!slider) return;

  const mesesEmbaralhados = [
    "Dezembro", "Março", "Outubro", "Julho", "Fevereiro",
    "Setembro", "Maio", "Janeiro", "Agosto", "Junho",
    "Novembro", "Abril"
  ];

  // Mapeamento secreto: posição do slider → mês real
  const mapaSecreto = [7, 4, 10, 1, 8, 11, 5, 12, 3, 9, 6, 2]; // números reais do mês

  let mesSelecionadoTemp = null;

  // O slider vai de 1 a 12, mas os labels são embaralhados
  slider.addEventListener("input", () => {
    const idx = parseInt(slider.value) - 1;
    const nomeMostrado = mesesEmbaralhados[idx];
    const mesReal = mapaSecreto[idx];
    // Mostra o nome embaralhado, esconde o número real
    displayMes.textContent = `Você vê: "${nomeMostrado}" (confie? 🤔)`;
    mesSelecionadoTemp = mesReal;
    btnConfirmarMes.disabled = false;
  });

  // A cada 2 segundos, rearranjar o mapa (mais caos)
  let intervaloEmbaralhar = setInterval(() => {
    if (dataSelecionada.mes) {
      clearInterval(intervaloEmbaralhar);
      return;
    }
    // Embaralha o array de nomes
    for (let i = mesesEmbaralhados.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mesesEmbaralhados[i], mesesEmbaralhados[j]] = [mesesEmbaralhados[j], mesesEmbaralhados[i]];
    }
    if (slider.value) {
      const idx = parseInt(slider.value) - 1;
      displayMes.textContent = `Você vê: "${mesesEmbaralhados[idx]}" (confie? 🤔)`;
    }
  }, 2000);

  btnConfirmarMes.addEventListener("click", () => {
    if (!mesSelecionadoTemp) return;
    dataSelecionada.mes = mesSelecionadoTemp;

    const nomesMeses = ["", "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
                            "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
    displayMes.textContent = `✓ Mês ${nomesMeses[mesSelecionadoTemp]} (${mesSelecionadoTemp}) salvo!`;
    displayMes.classList.add("capturado");
    slider.disabled = true;
    btnConfirmarMes.disabled = true;
    clearInterval(intervaloEmbaralhar);
    mostrarFeedback(`Mês ${nomesMeses[mesSelecionadoTemp]} confirmado! 🎉`, "sucesso");
    atualizarPreview();
  });
})();

// ══════════════════════════════════════════════════════════
// JOGO 3 — ANO: Campo que apaga letras aleatórias enquanto digita
// ══════════════════════════════════════════════════════════
(function iniciarJogo3() {
  const input = document.getElementById("input-ano");
  const btnConfirmarAno = document.getElementById("btn-confirmar-ano");
  const displayAno = document.getElementById("display-ano");
  if (!input) return;

  let digitando = false;
  let apagadorTimeout = null;

  input.addEventListener("input", () => {
    if (digitando) return;
    digitando = true;

    clearTimeout(apagadorTimeout);

    // Com 60% de chance, apaga um caractere aleatório após 400ms
    apagadorTimeout = setTimeout(() => {
      if (Math.random() < 0.6 && input.value.length > 0) {
        const pos = Math.floor(Math.random() * input.value.length);
        input.value = input.value.slice(0, pos) + input.value.slice(pos + 1);
        displayAno.textContent = `Oops! O teclado deletou algo... 💀 (${input.value})`;
      }
      digitando = false;

      // Valida se parece um ano
      const ano = parseInt(input.value);
      btnConfirmarAno.disabled = !(ano >= 1900 && ano <= 2025);
    }, 400);
  });

  // Adiciona ruído extra: teclas específicas digitam número errado
  input.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9") {
      // 30% de chance de trocar o número digitado
      if (Math.random() < 0.3) {
        e.preventDefault();
        const numErrado = String(Math.floor(Math.random() * 10));
        const pos = input.selectionStart;
        input.value = input.value.slice(0, pos) + numErrado + input.value.slice(input.selectionEnd);
        input.setSelectionRange(pos + 1, pos + 1);
        displayAno.textContent = `Tecla traída! Digitou ${e.key}, saiu ${numErrado} 😈`;
      }
    }
  });

  btnConfirmarAno.addEventListener("click", () => {
    const ano = parseInt(input.value);
    if (ano >= 1900 && ano <= 2025) {
      dataSelecionada.ano = ano;
      displayAno.textContent = `✓ Ano ${ano} confirmado!`;
      displayAno.classList.add("capturado");
      input.disabled = true;
      btnConfirmarAno.disabled = true;
      mostrarFeedback(`Ano ${ano} registrado! Você sobreviveu! 💪`, "sucesso");
      atualizarPreview();
    } else {
      mostrarFeedback("Ano inválido! Use um entre 1900 e 2025.", "erro");
    }
  });
})();

// ══════════════════════════════════════════════════════════
// SALVAR NO INDEXEDDB
// ══════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const btnSalvar = document.getElementById("btn-salvar");
  if (!btnSalvar) return;

  btnSalvar.disabled = true;

  btnSalvar.addEventListener("click", async () => {
    const { dia, mes, ano } = dataSelecionada;

    if (!dia || !mes || !ano) {
      mostrarFeedback("Complete os três campos antes de salvar!", "erro");
      return;
    }

    const dataFormatada = `${String(dia).padStart(2,"0")}/${String(mes).padStart(2,"0")}/${ano}`;

    const registro = {
      data_nascimento: dataFormatada,
      metodo: "caos-ui-ux",
    };

    try {
      btnSalvar.disabled = true;
      btnSalvar.textContent = "Salvando...";

      const id = await adicionarData(registro);

      btnSalvar.textContent = "✓ Salvo!";
      btnSalvar.classList.add("salvo");
      mostrarFeedback(`🎉 Data ${dataFormatada} salva no IndexedDB! (ID: ${id})`, "sucesso");

      // Mostra o histórico salvo
      const todas = await listarDatas();
      console.table(todas);
      renderizarHistorico(todas);
    } catch (err) {
      btnSalvar.textContent = "Salvar Data";
      btnSalvar.disabled = false;
      mostrarFeedback("Erro ao salvar no banco: " + err.message, "erro");
      console.error(err);
    }
  });
});

function renderizarHistorico(registros) {
  const container = document.getElementById("historico");
  if (!container) return;

  container.innerHTML = "<h3>📦 Registros no IndexedDB</h3>";

  if (!registros.length) {
    container.innerHTML += "<p>Nenhum registro ainda.</p>";
    return;
  }

  const tabela = document.createElement("table");
  tabela.innerHTML = `
    <thead>
      <tr><th>ID</th><th>Data de Nascimento</th><th>Método</th><th>Salvo em</th></tr>
    </thead>
    <tbody>
      ${registros.map(r => `
        <tr>
          <td>${r.id}</td>
          <td>${r.data_nascimento}</td>
          <td>${r.metodo}</td>
          <td>${new Date(r.salvo_em).toLocaleString("pt-BR")}</td>
        </tr>
      `).join("")}
    </tbody>
  `;
  container.appendChild(tabela);
  container.style.display = "block";
}
