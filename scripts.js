/* =======================================================================
   SCRIPTS DO SITE DA DRA. LÍGIA BARBOSA
   -----------------------------------------------------------------------
   Este arquivo cuida do COMPORTAMENTO do site: o que acontece quando a
   pessoa clica, arrasta, rola a página, etc.

   COMO ESTÁ ORGANIZADO:
     0. Configurações (números, textos e listas que você pode mudar fácil)
     1. Faixas de etiquetas que rolam
     2. Janela do antes e depois (comparador)
     3. Carrossel de depoimentos
     4. Agendamento pelo WhatsApp (as 4 perguntas)
     5. Aparecer ao rolar + barra de leitura        <- PARTE AVANÇADA
     6. Dentinhos coloridos que dá para arrastar    <- PARTE AVANÇADA
     7. Ligando tudo (as funções são chamadas lá no final)

   Onde você ver "⚠ PARTE AVANÇADA", é uma parte mais difícil de entender.
   Ela está explicada nos comentários, mas não precisa mexer nela para
   fazer manutenções do dia a dia.
   ======================================================================= */


/* =======================================================================
   0. CONFIGURAÇÕES
   O que mais muda com o tempo fica aqui no começo, fácil de achar.
   ======================================================================= */

// Número do WhatsApp da clínica. Formato: 55 + DDD + número, só números.
// TROCAR: esse é um número de exemplo! (Belém usa DDD 91, por exemplo: 5591988887777)
var NUMERO_WHATSAPP = "5511999990000";

// Nome que aparece no começo da mensagem do WhatsApp
var NOME_DOUTORA = "Dra. Lígia";

// De quantos em quantos milissegundos o depoimento troca sozinho (1000 = 1 segundo)
var TEMPO_TROCA_DEPOIMENTO = 6500;

// Etiquetas das faixas que rolam. Cada uma tem o texto e a cor da bolinha.
var LISTA_ETIQUETAS = [
    { texto: "Odontopediatria",     cor: "#d9c4f7" },
    { texto: "Limpeza profissional", cor: "#f1a5ec" },
    { texto: "Clareamento",         cor: "#b7efb4" },
    { texto: "Prevenção de cáries", cor: "#e2362a" },
    { texto: "Ortodontia",          cor: "#6cc4f0" },
    { texto: "Implantes",           cor: "#ecc844" },
    { texto: "Urgência 24h",        cor: "#f5a640" }
];

// Nome do serviço (para o resumo) e a frase que vai na mensagem do WhatsApp.
// A palavra da esquerda (caries, limpeza...) tem que ser igual ao data-valor no HTML.
var SERVICOS = {
    caries:    { nome: "Tratamento de cáries e restaurações", frase: "Tenho interesse em tratamento de cáries e restaurações." },
    limpeza:   { nome: "Limpeza e clareamento",               frase: "Tenho interesse em limpeza e clareamento." },
    implantes: { nome: "Implantes e cirurgias",               frase: "Tenho interesse em implantes e cirurgias." },
    avaliacao: { nome: "Avaliação geral",                     frase: "Gostaria de uma avaliação geral, pois ainda não sei qual tratamento é o ideal." },
    urgencia:  { nome: "Urgência",                            frase: "É uma urgência, então peço retorno o quanto antes, por favor." }
};

// Como o sexo aparece no resumo
var NOMES_SEXO = {
    feminino:  "Feminino",
    masculino: "Masculino",
    nao:       "Não informado"
};


/* =======================================================================
   1. FAIXAS DE ETIQUETAS QUE ROLAM
   O HTML tem 3 faixas vazias. Aqui eu encho elas com as etiquetas.
   ======================================================================= */
function montarFaixas() {
    var trilhos = document.querySelectorAll(".faixa-trilho");

    for (var i = 0; i < trilhos.length; i++) {

        // A terceira faixa (número 2, porque o computador começa a contar do zero)
        // começa por outra etiqueta, para não ficar igual à primeira.
        var lista = LISTA_ETIQUETAS;
        if (i === 2) {
            lista = LISTA_ETIQUETAS.slice(3).concat(LISTA_ETIQUETAS.slice(0, 3));
        }

        // Monta o HTML de todas as etiquetas, uma depois da outra
        var html = "";
        for (var j = 0; j < lista.length; j++) {
            html = html + '<span class="etiqueta">' +
                          '<span class="etiqueta-bolinha" style="background:' + lista[j].cor + '"></span>' +
                          lista[j].texto +
                          '</span>';
        }

        // Repete 4 vezes para a faixa nunca ficar vazia enquanto anda
        trilhos[i].innerHTML = html + html + html + html;
    }
}


/* =======================================================================
   2. JANELA DO ANTES E DEPOIS (comparador)
   Clicou num cartão de serviço -> abre a janela com as duas fotos.
   A linha branca divide a imagem: à esquerda o "antes", à direita o "depois".
   ======================================================================= */

// Pegando os elementos do HTML que vou usar (cada um tem um id)
var janelaFundo     = document.getElementById("janelaAntesDepois");
var janelaTitulo    = document.getElementById("janelaTitulo");
var janelaDescricao = document.getElementById("janelaDescricao");
var janelaFechar    = document.getElementById("janelaFechar");
var janelaBotao     = document.getElementById("janelaBotaoAgendar");
var comparador      = document.getElementById("comparador");
var comparadorLinha = document.getElementById("comparadorLinha");
var fotoAntes       = document.getElementById("fotoAntes");
var fotoDepois      = document.getElementById("fotoDepois");

// Move a linha para uma posição de 0 a 100 (em %) e corta a foto do "antes"
function moverLinha(porcentagem) {
    if (porcentagem < 0)   { porcentagem = 0; }
    if (porcentagem > 100) { porcentagem = 100; }

    comparadorLinha.style.left = porcentagem + "%";
    // clip-path corta a foto "antes" pela direita, deixando só a parte da esquerda
    fotoAntes.style.clipPath = "inset(0 " + (100 - porcentagem) + "% 0 0)";
    comparadorLinha.setAttribute("data-posicao", porcentagem);
}

// Abre a janela com os dados do cartão clicado
function abrirJanela(cartao) {
    janelaTitulo.textContent    = cartao.querySelector(".cartao-titulo").textContent;
    janelaDescricao.textContent = cartao.querySelector(".cartao-descricao").textContent;

    // As fotos estão escritas no HTML, nos atributos data-foto-antes e data-foto-depois
    fotoAntes.src  = cartao.getAttribute("data-foto-antes");
    fotoDepois.src = cartao.getAttribute("data-foto-depois");

    moverLinha(50);                                   // sempre começa no meio
    janelaFundo.classList.add("aberta");              // mostra a janela
    document.body.style.overflow = "hidden";          // trava a rolagem do site por trás
}

// Fecha a janela
function fecharJanela() {
    janelaFundo.classList.remove("aberta");
    document.body.style.overflow = "";
}

// Deixa um cartão clicável (também funciona com Enter ou espaço no teclado)
function prepararCartao(cartao) {
    cartao.addEventListener("click", function () {
        abrirJanela(cartao);
    });
    cartao.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirJanela(cartao);
        }
    });
}

function ligarJanelaAntesDepois() {
    // Se a página não tem a janela (ex.: uma página nova), não faz nada e não dá erro
    if (janelaFundo === null) { return; }

    // Liga todos os cartões de serviço
    var cartoes = document.querySelectorAll(".cartao-servico");
    for (var i = 0; i < cartoes.length; i++) {
        prepararCartao(cartoes[i]);
    }

    // Formas de fechar: botão X, clicar no fundo escuro, botão "Quero agendar" ou tecla Esc
    janelaFechar.addEventListener("click", fecharJanela);
    janelaBotao.addEventListener("click", fecharJanela);
    janelaFundo.addEventListener("click", function (evento) {
        if (evento.target === janelaFundo) {   // só se clicou no fundo, e não dentro da janela
            fecharJanela();
        }
    });
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            fecharJanela();
        }
    });

    // ----- Arrastar a linha -----
    // ⚠ PARTE AVANÇADA: "pointer events" funcionam igual para mouse e dedo.
    // setPointerCapture faz a linha continuar seguindo o dedo mesmo que ele saia do quadrado.
    var arrastando = false;

    function moverPeloPonteiro(evento) {
        var caixa = comparador.getBoundingClientRect();   // posição e tamanho do quadrado na tela
        var porcentagem = (evento.clientX - caixa.left) / caixa.width * 100;
        moverLinha(porcentagem);
    }

    comparador.addEventListener("pointerdown", function (evento) {
        arrastando = true;
        comparador.setPointerCapture(evento.pointerId);
        moverPeloPonteiro(evento);
    });
    comparador.addEventListener("pointermove", function (evento) {
        if (arrastando) {
            moverPeloPonteiro(evento);
        }
    });
    comparador.addEventListener("pointerup", function () { arrastando = false; });
    comparador.addEventListener("pointercancel", function () { arrastando = false; });

    // Também dá para mexer a linha com as setas do teclado
    comparadorLinha.addEventListener("keydown", function (evento) {
        var atual = Number(comparadorLinha.getAttribute("data-posicao"));
        if (evento.key === "ArrowLeft")  { moverLinha(atual - 5); evento.preventDefault(); }
        if (evento.key === "ArrowRight") { moverLinha(atual + 5); evento.preventDefault(); }
    });
}


/* =======================================================================
   3. CARROSSEL DE DEPOIMENTOS
   Os depoimentos ficam empilhados. Só o que tem a classe "ativo" aparece.
   Os que já passaram ganham a classe "anterior" (ficam do lado esquerdo).
   ======================================================================= */
var depoimentoAtual = 0;       // qual depoimento está aparecendo (0 = o primeiro)
var cronometroDepoimentos = null;

function mostrarDepoimento(numero) {
    var depoimentos = document.querySelectorAll(".depoimento");
    var perfis = document.querySelectorAll(".perfil");

    // Se passou do último, volta para o primeiro (e vice-versa)
    if (numero >= depoimentos.length) { numero = 0; }
    if (numero < 0) { numero = depoimentos.length - 1; }
    depoimentoAtual = numero;

    for (var i = 0; i < depoimentos.length; i++) {
        // Primeiro limpa as classes de todos...
        depoimentos[i].classList.remove("ativo");
        depoimentos[i].classList.remove("anterior");
        perfis[i].classList.remove("ativo");

        // ...depois coloca a certa em cada um
        if (i === numero) {
            depoimentos[i].classList.add("ativo");
            perfis[i].classList.add("ativo");
        } else if (i < numero) {
            depoimentos[i].classList.add("anterior");
        }
    }
}

// Começa (ou recomeça) a troca automática
function iniciarTrocaAutomatica() {
    pararTrocaAutomatica();
    // Quem pediu "reduzir movimento" no aparelho não recebe troca automática
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }
    cronometroDepoimentos = setInterval(function () {
        mostrarDepoimento(depoimentoAtual + 1);
    }, TEMPO_TROCA_DEPOIMENTO);
}

function pararTrocaAutomatica() {
    if (cronometroDepoimentos !== null) {
        clearInterval(cronometroDepoimentos);
        cronometroDepoimentos = null;
    }
}

// Faz um perfil ser clicável
function prepararPerfil(perfil, numero) {
    perfil.addEventListener("click", function () {
        mostrarDepoimento(numero);
        iniciarTrocaAutomatica();
    });
}

function ligarCarrossel() {
    // Se a página não tem carrossel, não faz nada
    if (document.querySelector(".carrossel") === null) { return; }

    var perfis = document.querySelectorAll(".perfil");
    for (var i = 0; i < perfis.length; i++) {
        prepararPerfil(perfis[i], i);
    }

    var carrossel = document.querySelector(".carrossel");
    var janela = document.querySelector(".carrossel-janela");

    // Pausa a troca quando o mouse está em cima, e volta quando sai
    carrossel.addEventListener("mouseenter", pararTrocaAutomatica);
    carrossel.addEventListener("mouseleave", iniciarTrocaAutomatica);

    // Arrastar o cartão para o lado troca o depoimento (no celular: deslizar o dedo)
    var comecoX = null;
    janela.addEventListener("pointerdown", function (evento) {
        comecoX = evento.clientX;
        pararTrocaAutomatica();
    });
    janela.addEventListener("pointerup", function (evento) {
        if (comecoX === null) { return; }
        var diferenca = evento.clientX - comecoX;
        comecoX = null;
        if (diferenca < -40) { mostrarDepoimento(depoimentoAtual + 1); }   // arrastou para a esquerda
        if (diferenca > 40)  { mostrarDepoimento(depoimentoAtual - 1); }   // arrastou para a direita
        iniciarTrocaAutomatica();
    });

    iniciarTrocaAutomatica();
}


/* =======================================================================
   4. AGENDAMENTO PELO WHATSAPP
   São 4 perguntas + 1 tela de resultado (5 "passos" no total).
   Só um passo aparece por vez. As respostas ficam guardadas aqui.
   ======================================================================= */
var passoAtual = 0;                    // 0 = nome, 1 = idade, 2 = sexo, 3 = serviço, 4 = resultado
var TOTAL_PERGUNTAS = 4;
var respostas = { sexo: "", servico: "" };   // nome e idade ficam nos campos de escrever

// Elementos do HTML
var passos          = document.querySelectorAll(".passo");
var campoNome       = document.getElementById("campoNome");
var campoIdade      = document.getElementById("campoIdade");
var mensagemErro    = document.getElementById("mensagemErro");
var botaoVoltar     = document.getElementById("botaoVoltar");
var botaoContinuar  = document.getElementById("botaoContinuar");
var botaoRefazer    = document.getElementById("botaoRefazer");
var assistenteBotoes   = document.getElementById("assistenteBotoes");
var assistenteContagem = document.getElementById("assistenteContagem");
var assistenteBarra    = document.getElementById("assistenteBarra");

// ----- Funções pequenas de ajuda -----

// Pega só o primeiro nome ("Ana Lima" vira "Ana")
function primeiroNome(nomeCompleto) {
    return nomeCompleto.trim().split(" ")[0];
}

// Tira espaços sobrando do começo, do fim e do meio do nome
function limparNome(nome) {
    return nome.trim().replace(/\s+/g, " ");
}

// Bom dia / Boa tarde / Boa noite, de acordo com a hora de agora
function saudacao() {
    var hora = new Date().getHours();
    if (hora < 12) { return "Bom dia"; }
    if (hora < 18) { return "Boa tarde"; }
    return "Boa noite";
}

// Escreve a idade do jeito certo ("1 ano", "7 anos", "menos de 1 ano")
function textoIdade(idade) {
    if (idade === 0) { return "menos de 1 ano"; }
    if (idade === 1) { return "1 ano"; }
    return idade + " anos";
}

// ----- Mostrar um passo -----
function mostrarPasso(numero) {
    passoAtual = numero;
    var terminou = (numero === 4);   // o passo 4 é a tela de resultado

    // Esconde todos os passos e mostra só o escolhido
    for (var i = 0; i < passos.length; i++) {
        if (i === numero) {
            passos[i].classList.remove("escondido");
        } else {
            passos[i].classList.add("escondido");
        }
    }

    // Texto "Pergunta 2 de 4" e barrinha de progresso
    if (terminou) {
        assistenteContagem.textContent = "Tudo certo!";
        assistenteBarra.style.width = "100%";
    } else {
        assistenteContagem.textContent = "Pergunta " + (numero + 1) + " de " + TOTAL_PERGUNTAS;
        assistenteBarra.style.width = ((numero + 1) / TOTAL_PERGUNTAS * 100) + "%";
    }

    // Botões: "Voltar" some no primeiro passo; na tela final só aparece "Refazer"
    if (numero === 0 || terminou) { botaoVoltar.classList.add("escondido"); }
    else { botaoVoltar.classList.remove("escondido"); }

    if (terminou) {
        assistenteBotoes.classList.add("escondido");
        botaoRefazer.classList.remove("escondido");
    } else {
        assistenteBotoes.classList.remove("escondido");
        botaoRefazer.classList.add("escondido");
    }

    // No último passo de pergunta o botão muda de texto
    if (numero === TOTAL_PERGUNTAS - 1) { botaoContinuar.textContent = "Ver minha mensagem"; }
    else { botaoContinuar.textContent = "Continuar"; }

    // Limpa erros antigos
    mensagemErro.textContent = "";
    campoNome.classList.remove("campo-erro");
    campoIdade.classList.remove("campo-erro");

    // Coloca o cursor no campo certo (só quando a pessoa já está usando o assistente)
    if (numero === 0 && usouAssistente) { campoNome.focus(); }
    if (numero === 1) { campoIdade.focus(); }
}

var usouAssistente = false;   // fica true depois do primeiro clique (para não abrir o teclado do celular sozinho)

// ----- Conferir se a resposta do passo atual está certinha -----
// Devolve true se está tudo bem, ou false (e mostra o erro) se faltou algo.
function respostaValida() {
    if (passoAtual === 0) {
        if (limparNome(campoNome.value).length < 2) {
            mensagemErro.textContent = "Digite o nome do paciente para continuar.";
            campoNome.classList.add("campo-erro");
            campoNome.focus();
            return false;
        }
    }

    if (passoAtual === 1) {
        var texto = campoIdade.value.trim();
        var idade = Number(texto);
        var idadeInvalida = (texto === "" || idade % 1 !== 0 || idade < 0 || idade > 120);
        if (idadeInvalida) {
            mensagemErro.textContent = "Digite uma idade válida, entre 0 e 120 anos.";
            campoIdade.classList.add("campo-erro");
            campoIdade.focus();
            return false;
        }
    }

    if (passoAtual === 2 && respostas.sexo === "") {
        mensagemErro.textContent = "Escolha uma das opções para continuar.";
        return false;
    }

    if (passoAtual === 3 && respostas.servico === "") {
        mensagemErro.textContent = "Escolha o serviço que você deseja.";
        return false;
    }

    return true;
}

// ----- Montar a mensagem do WhatsApp -----
// A mensagem muda conforme as respostas: saudação, idade (menor ou adulto), sexo e serviço.
function montarMensagem() {
    var nome = limparNome(campoNome.value);
    var idade = parseInt(campoIdade.value, 10);
    var servico = SERVICOS[respostas.servico];

    // Texto do sexo (se a pessoa preferiu não informar, fica vazio)
    var sexoTexto = "";
    if (respostas.sexo === "feminino")  { sexoTexto = "sexo feminino"; }
    if (respostas.sexo === "masculino") { sexoTexto = "sexo masculino"; }

    var linhas = [];
    linhas.push(saudacao() + ", " + NOME_DOUTORA + "!");

    if (idade < 18) {
        // Paciente menor de idade: quem escreve é o responsável
        var dadosMenor = textoIdade(idade);
        if (sexoTexto !== "") { dadosMenor = dadosMenor + ", " + sexoTexto; }
        linhas.push("Sou responsável por " + nome + " (" + dadosMenor + ") e gostaria de agendar uma consulta.");
    } else {
        // Paciente adulto: ele mesmo escreve
        var dadosAdulto = "tenho " + textoIdade(idade);
        if (sexoTexto !== "") { dadosAdulto = dadosAdulto + " (" + sexoTexto + ")"; }
        linhas.push("Meu nome é " + nome + ", " + dadosAdulto + " e gostaria de agendar uma consulta.");
    }

    linhas.push(servico.frase);

    if (respostas.servico === "urgencia") {
        linhas.push("Aguardo seu retorno. Obrigado(a)!");
    } else {
        linhas.push("Poderia me informar os horários disponíveis? Obrigado(a)!");
    }

    return linhas.join("\n");   // \n = pular linha
}

// ----- Preencher a tela de resultado -----
function mostrarResultado() {
    var nome = limparNome(campoNome.value);
    var idade = parseInt(campoIdade.value, 10);
    var mensagem = montarMensagem();

    document.getElementById("resultadoTitulo").textContent = "Prontinho, " + primeiroNome(nome) + "!";
    document.getElementById("resultadoMensagem").textContent = mensagem;

    // Resumo: 4 linhas (título + valor)
    var resumo = [
        ["Paciente", nome],
        ["Idade", textoIdade(idade)],
        ["Sexo", NOMES_SEXO[respostas.sexo]],
        ["Serviço", SERVICOS[respostas.servico].nome]
    ];
    var html = "";
    for (var i = 0; i < resumo.length; i++) {
        html = html + '<div class="resumo-linha">' +
                      '<span class="resumo-titulo">' + resumo[i][0] + '</span>' +
                      '<span class="resumo-valor"></span>' +
                      '</div>';
    }
    var caixaResumo = document.getElementById("resultadoResumo");
    caixaResumo.innerHTML = html;

    // O valor é escrito com textContent (e não dentro do HTML acima)
    // para que o que a pessoa digitou nunca vire código por acidente.
    var valores = caixaResumo.querySelectorAll(".resumo-valor");
    for (var j = 0; j < valores.length; j++) {
        valores[j].textContent = resumo[j][1];
    }

    // Link do botão verde: wa.me/NUMERO?text=MENSAGEM
    // encodeURIComponent transforma a mensagem em algo que pode ir dentro de um link.
    document.getElementById("botaoWhatsapp").href =
        "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(mensagem);
}

// ----- Botões -----
function avancar() {
    usouAssistente = true;
    if (!respostaValida()) { return; }

    if (passoAtual === TOTAL_PERGUNTAS - 1) {
        mostrarResultado();
        mostrarPasso(4);
    } else {
        mostrarPasso(passoAtual + 1);
    }
}

function voltar() {
    if (passoAtual > 0) { mostrarPasso(passoAtual - 1); }
}

function refazer() {
    campoNome.value = "";
    campoIdade.value = "";
    respostas.sexo = "";
    respostas.servico = "";
    var opcoes = document.querySelectorAll(".opcao");
    for (var i = 0; i < opcoes.length; i++) {
        opcoes[i].classList.remove("selecionada");
    }
    mostrarPasso(0);
}

// ----- Escolher uma opção (sexo ou serviço) -----
function escolherOpcao(opcaoClicada) {
    var grupo = opcaoClicada.getAttribute("data-grupo");   // "sexo" ou "servico"
    var valor = opcaoClicada.getAttribute("data-valor");   // ex.: "feminino"

    // Tira a marcação das outras opções do mesmo grupo
    var todas = document.querySelectorAll('.opcao[data-grupo="' + grupo + '"]');
    for (var i = 0; i < todas.length; i++) {
        todas[i].classList.remove("selecionada");
    }

    opcaoClicada.classList.add("selecionada");
    respostas[grupo] = valor;        // guarda a resposta
    mensagemErro.textContent = "";
}

function prepararOpcao(opcao) {
    opcao.addEventListener("click", function () { escolherOpcao(opcao); });
    opcao.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            escolherOpcao(opcao);
        }
    });
}

function ligarAssistente() {
    // Se a página não tem o assistente do WhatsApp, não faz nada
    if (campoNome === null) { return; }

    var opcoes = document.querySelectorAll(".opcao");
    for (var i = 0; i < opcoes.length; i++) {
        prepararOpcao(opcoes[i]);
    }

    botaoContinuar.addEventListener("click", avancar);
    botaoVoltar.addEventListener("click", voltar);
    botaoRefazer.addEventListener("click", refazer);

    // Apertar Enter dentro dos campos de escrever também avança
    campoNome.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter") { avancar(); }
    });
    campoIdade.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter") { avancar(); }
    });

    // Quando a pessoa começa a digitar, o erro some
    function limparErro() {
        mensagemErro.textContent = "";
        campoNome.classList.remove("campo-erro");
        campoIdade.classList.remove("campo-erro");
    }
    campoNome.addEventListener("input", limparErro);
    campoIdade.addEventListener("input", limparErro);

    mostrarPasso(0);
    passos[0].style.animation = "none";   // o primeiro passo aparece sem animação ao abrir o site
}


/* =======================================================================
   5. APARECER AO ROLAR + BARRA DE LEITURA
   ⚠ PARTE AVANÇADA
   -----------------------------------------------------------------------
   Todo elemento com a classe "aparecer" começa invisível. Quando ele entra
   na tela, ganha a classe "visivel" e a animação (definida no CSS) roda.

   Para saber "quando entrou na tela" uso o IntersectionObserver: é um
   "vigia" do navegador que avisa quando um elemento fica visível.
   Você não precisa entender como ele funciona por dentro: para fazer um
   elemento novo aparecer assim, é só colocar class="aparecer" nele no HTML.
   ======================================================================= */
function ligarAparecerAoRolar() {
    var elementos = document.querySelectorAll(".aparecer");

    // Navegadores muito antigos não têm o "vigia": então mostramos tudo de uma vez
    if (!("IntersectionObserver" in window)) {
        for (var i = 0; i < elementos.length; i++) {
            elementos[i].classList.add("visivel");
        }
        return;
    }

    var vigia = new IntersectionObserver(function (avisos) {
        for (var j = 0; j < avisos.length; j++) {
            if (avisos[j].isIntersecting) {                 // entrou na tela!
                avisos[j].target.classList.add("visivel");
                vigia.unobserve(avisos[j].target);          // já apareceu, não precisa vigiar mais
            }
        }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });  // 12% do elemento já precisa estar à mostra

    for (var k = 0; k < elementos.length; k++) {
        vigia.observe(elementos[k]);
    }
}

// Barra rosa fininha no topo: mostra quanto da página já foi rolado
function ligarBarraDeLeitura() {
    var barra = document.getElementById("barraLeitura");
    if (barra === null) { return; }

    function atualizarBarra() {
        var alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
        var porcentagem = 0;
        if (alturaTotal > 0) {
            porcentagem = window.scrollY / alturaTotal;     // número de 0 a 1
        }
        barra.style.transform = "scaleX(" + porcentagem + ")";
    }

    window.addEventListener("scroll", atualizarBarra);
    atualizarBarra();
}


/* =======================================================================
   6. DENTINHOS COLORIDOS QUE DÁ PARA ARRASTAR
   ⚠ PARTE AVANÇADA (usa uma "física" simples feita à mão)
   -----------------------------------------------------------------------
   O que eles fazem:
     - fogem do mouse quando ele chega perto
     - dá para arrastar e soltar (eles voltam para o lugar quicando)
     - um clique faz o dentinho dar uma volta completa
   Como funciona, resumindo: cada dentinho tem uma "casa" (a posição do CSS).
   Guardamos o quanto ele se afastou da casa (x e y) e a velocidade (vx, vy).
   60 vezes por segundo, uma "mola" puxa ele de volta para casa.
   Na prática: se for só trocar cores ou posição, mexa no CSS (.dentilhao-1...)
   e não neste bloco.
   ======================================================================= */
function ligarDentilhoes() {
    var topo = document.querySelector(".topo");
    if (topo === null) { return; }
    var elementos = topo.querySelectorAll(".dentilhao");
    if (elementos.length === 0) { return; }

    // Quem pediu "reduzir movimento" fica com os dentinhos parados
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }

    var mouse = { x: -9999, y: -9999, perto: false };
    var rodando = false;

    // Uma ficha com os dados de cada dentinho
    var dentilhoes = [];
    for (var i = 0; i < elementos.length; i++) {
        dentilhoes.push({
            elemento: elementos[i],
            x: 0, y: 0,            // quanto saiu da "casa"
            vx: 0, vy: 0,          // velocidade
            inclinacao: 0,         // o quanto está inclinado
            giro: 0,               // giro atual (em graus)
            giroAlvo: 0,           // giro que ele quer chegar (soma 360 a cada clique)
            tamanho: 1,            // 1 = tamanho normal
            arrastando: false,
            saidaX: 0, saidaY: 0,  // onde o dedo pegou
            ultimoX: 0, ultimoY: 0,
            movimento: 0           // soma do quanto arrastou (para diferenciar clique de arrasto)
        });
    }

    // Mantém um número entre um mínimo e um máximo
    function limitar(valor, minimo, maximo) {
        if (valor < minimo) { return minimo; }
        if (valor > maximo) { return maximo; }
        return valor;
    }

    // Esse bloco roda 60 vezes por segundo enquanto o topo está na tela
    function atualizarQuadro() {
        for (var i = 0; i < dentilhoes.length; i++) {
            var d = dentilhoes[i];
            var caixa = d.elemento.getBoundingClientRect();
            var centroX = caixa.left + caixa.width / 2;
            var centroY = caixa.top + caixa.height / 2;
            var difX = centroX - mouse.x;
            var difY = centroY - mouse.y;
            var distancia = Math.sqrt(difX * difX + difY * difY) || 1;

            if (!d.arrastando) {
                // Mola: puxa de volta para a "casa"
                d.vx = d.vx - d.x * 0.045;
                d.vy = d.vy - d.y * 0.045;

                // Se o mouse está a menos de 110px, empurra o dentinho para longe
                if (mouse.perto && distancia < 110) {
                    var forca = (110 - distancia) / 110 * 1.6;
                    d.vx = d.vx + difX / distancia * forca;
                    d.vy = d.vy + difY / distancia * forca;
                }

                // Atrito (faz ele parar aos poucos) e movimento
                d.vx = d.vx * 0.88;
                d.vy = d.vy * 0.88;
                d.x = d.x + d.vx;
                d.y = d.y + d.vy;
            }

            // Inclina conforme a velocidade; o giro do clique vai chegando ao alvo aos poucos
            d.inclinacao = d.inclinacao + (limitar(d.vx * 4, -30, 30) - d.inclinacao) * 0.16;
            d.giro = d.giro + (d.giroAlvo - d.giro) * 0.09;

            // Cresce um pouquinho quando arrastado ou com o mouse em cima
            var tamanhoDesejado = 1;
            if (d.arrastando) { tamanhoDesejado = 1.2; }
            else if (mouse.perto && distancia < 90) { tamanhoDesejado = 1.12; }
            d.tamanho = d.tamanho + (tamanhoDesejado - d.tamanho) * 0.18;

            d.elemento.style.transform =
                "translate3d(" + d.x.toFixed(1) + "px," + d.y.toFixed(1) + "px,0) " +
                "rotate(" + (d.inclinacao + d.giro).toFixed(1) + "deg) " +
                "scale(" + d.tamanho.toFixed(3) + ")";
        }

        if (rodando) { requestAnimationFrame(atualizarQuadro); }
    }

    function comecar() {
        if (!rodando) {
            rodando = true;
            requestAnimationFrame(atualizarQuadro);
        }
    }
    function parar() { rodando = false; }

    // Só gasta bateria quando o topo do site está visível na tela
    new IntersectionObserver(function (avisos) {
        if (avisos[0].isIntersecting && !document.hidden) { comecar(); } else { parar(); }
    }).observe(topo);

    // Para também quando a aba do navegador fica escondida
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) { parar(); } else { comecar(); }
    });

    // Acompanha o mouse (ignora o dedo, porque no celular não existe "mouse perto")
    topo.addEventListener("pointermove", function (evento) {
        if (evento.pointerType === "touch") { return; }
        mouse.x = evento.clientX;
        mouse.y = evento.clientY;
        mouse.perto = true;
    });
    topo.addEventListener("pointerleave", function () { mouse.perto = false; });

    // Arrastar e clicar em um dentinho
    function prepararDentilhao(d) {
        var el = d.elemento;

        el.addEventListener("pointerdown", function (evento) {
            d.arrastando = true;
            d.movimento = 0;
            el.setPointerCapture(evento.pointerId);
            d.saidaX = evento.clientX - d.x;
            d.saidaY = evento.clientY - d.y;
            d.ultimoX = evento.clientX;
            d.ultimoY = evento.clientY;
            d.vx = 0;
            d.vy = 0;
            el.classList.add("arrastando");
            evento.preventDefault();
        });

        el.addEventListener("pointermove", function (evento) {
            if (!d.arrastando) { return; }
            d.x = limitar(evento.clientX - d.saidaX, -260, 260);
            d.y = limitar(evento.clientY - d.saidaY, -160, 260);
            d.vx = (evento.clientX - d.ultimoX) * 0.6;
            d.vy = (evento.clientY - d.ultimoY) * 0.6;
            d.movimento = d.movimento + Math.abs(evento.clientX - d.ultimoX) + Math.abs(evento.clientY - d.ultimoY);
            d.ultimoX = evento.clientX;
            d.ultimoY = evento.clientY;
        });

        function soltar() {
            if (!d.arrastando) { return; }
            d.arrastando = false;
            el.classList.remove("arrastando");
            if (d.movimento < 6) {          // quase não mexeu = foi só um clique
                d.giroAlvo = d.giroAlvo + 360;   // dá uma volta completa
                d.vy = d.vy - 7;                 // e dá um pulinho
            }
        }
        el.addEventListener("pointerup", soltar);
        el.addEventListener("pointercancel", soltar);
    }

    for (var j = 0; j < dentilhoes.length; j++) {
        prepararDentilhao(dentilhoes[j]);
    }
}


/* =======================================================================
   7. LIGANDO TUDO
   Aqui eu chamo (executo) cada parte criada lá em cima, uma por uma.
   Se um dia você quiser desligar uma parte do site, é só comentar a linha
   dela (colocando // na frente).
   Cada função confere se os elementos dela existem na página. Por isso este
   MESMO arquivo pode ser usado em páginas novas, mesmo que elas não tenham
   carrossel, formulário, etc.
   ======================================================================= */
montarFaixas();
ligarJanelaAntesDepois();
ligarCarrossel();
ligarAssistente();
ligarAparecerAoRolar();
ligarBarraDeLeitura();
ligarDentilhoes();
