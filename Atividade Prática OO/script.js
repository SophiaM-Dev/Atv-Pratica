// ===============================
// CLASSE USUARIO (POO)
// ===============================
class Usuario {
    constructor(id, nome, idade, foto, lat, long) {
        this.id = id;
        this.nome = nome;
        this.idade = parseInt(idade);
        this.foto = foto;
        this.lat = lat;
        this.long = long;
    }

    gerarCard() {
        return `
            <div class="card">
                <img src="${this.foto || 'https://via.placeholder.com/100'}">
                <h3>${this.nome}</h3>
                <p><b>${this.idade} anos</b></p>
               
                
                <div style="margin-top:15px; display:flex; gap:5px; justify-content:center;">
                    <button class="btn-warning" onclick="prepararEdicao(${this.id})">Editar</button>
                    <button class="btn-danger" onclick="excluirUsuario(${this.id})">Excluir</button>
                </div>
            </div>
        `;
    }
}

// ===============================
// ESTADO DA APLICAÇÃO
// ===============================
let usuarios = JSON.parse(localStorage.getItem('usuarios_pro')) || [];
let fotoAtual = "";
let latAtual = "0.000";
let longAtual = "0.000";
let editandoId = null;
let ordemCrescente = true;

// ===============================
// CÂMERA E LOCALIZAÇÃO
// ===============================
function ativarCamera() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => document.getElementById("video").srcObject = stream)
        .catch(() => alert("Câmera não permitida."));
}

function capturarFoto() {
    const video = document.getElementById("video");
    const canvas = document.getElementById("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    fotoAtual = canvas.toDataURL("image/png");
    document.getElementById("dragArea").innerHTML = `<img src="${fotoAtual}" width="100" style="border-radius:10px">`;
}

function capturarLocalizacao() {
    const status = document.getElementById("statusLocalizacao");
    if (!navigator.geolocation) return alert("Sem suporte a GPS.");
    status.innerHTML = "🛰️ Localizando...";
    navigator.geolocation.getCurrentPosition(pos => {
        latAtual = pos.coords.latitude.toFixed(4);
        longAtual = pos.coords.longitude.toFixed(4);
        status.innerHTML = `Sucesso: ${latAtual}, ${longAtual}`;
    });
}

// ===============================
// CRUD E LÓGICA CORE
// ===============================
function cadastrar() {
    const nome = document.getElementById("nome").value.trim();
    const idade = document.getElementById("idade").value;
    const msgErro = document.getElementById("msgErro");

    // Validação Inteligente
    if (nome.length < 3 || !idade || idade <= 0) {
        msgErro.innerText = "Nome (min. 3) e idade válida são obrigatórios!";
        return;
    }
    if (!fotoAtual) {
        msgErro.innerText = "Por favor, capture uma foto primeiro.";
        return;
    }
    msgErro.innerText = "";

    if (editandoId) {
        // Modo Edição com MAP
        usuarios = usuarios.map(u => u.id === editandoId ?
            new Usuario(u.id, nome, idade, fotoAtual, latAtual, longAtual) : u);
        editandoId = null;
        document.getElementById("btnCadastrar").innerText = "Cadastrar";
    } else {
        // Novo com POO
        const novo = new Usuario(Date.now(), nome, idade, fotoAtual, latAtual, longAtual);
        usuarios.push(novo);
    }

    limparCampos();
    salvarERenderizar();
}

function excluirUsuario(id) {
    if (confirm("Deseja excluir permanentemente?")) {
        usuarios = usuarios.filter(u => u.id !== id);
        salvarERenderizar();
    }
}

function prepararEdicao(id) {
    const u = usuarios.find(u => u.id === id);
    document.getElementById("nome").value = u.nome;
    document.getElementById("idade").value = u.idade;
    fotoAtual = u.foto;
    latAtual = u.lat;
    longAtual = u.long;
    editandoId = id;
    document.getElementById("btnCadastrar").innerText = "Atualizar";
    document.getElementById("dragArea").innerHTML = `<img src="${fotoAtual}" width="100">`;
}

// ===============================
// FILTROS E ESTATÍSTICAS
// ===============================
function salvarERenderizar() {
    localStorage.setItem('usuarios_pro', JSON.stringify(usuarios));
    atualizarEstatisticas();
    filtrar();
}

function filtrar() {
    const termo = document.getElementById("inputBusca").value.toLowerCase();
    const lista = document.getElementById("listaUsuarios");
    lista.innerHTML = "";

    const filtrados = usuarios.filter(u => u.nome.toLowerCase().includes(termo));
   
    filtrados.forEach(u => {
       
        const userObj = new Usuario(u.id, u.nome, u.idade, u.foto, u.lat, u.long);
        lista.innerHTML += userObj.gerarCard();
    });
}

function atualizarEstatisticas() {
    const total = usuarios.length;
    document.getElementById("statTotal").innerText = total;

    if (total > 0) {
        const idades = usuarios.map(u => parseInt(u.idade));
        const media = (idades.reduce((a, b) => a + b, 0) / total).toFixed(1);
        document.getElementById("statMedia").innerText = media;
        document.getElementById("statMaior").innerText = Math.max(...idades);
        document.getElementById("statMenor").innerText = Math.min(...idades);
    } else {
        document.getElementById("statMedia").innerText = "0";
        document.getElementById("statMaior").innerText = "0";
        document.getElementById("statMenor").innerText = "0";
    }
}

function alternarOrdem() {
    ordemCrescente = !ordemCrescente;
    usuarios.sort((a, b) => ordemCrescente ? a.idade - b.idade : b.idade - a.idade);
    document.getElementById("btnOrdem").innerText = `Idade: ${ordemCrescente ? 'ASC' : 'DESC'}`;
    salvarERenderizar();
}

// ===============================
// UTILITÁRIOS
// ===============================
function toggleTema() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('tema', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

function limparTudo() {
    if (confirm("Apagar todos os registros do navegador?")) {
        usuarios = [];
        salvarERenderizar();
    }
}

function limparCampos() {
    document.getElementById("nome").value = "";
    document.getElementById("idade").value = "";
    fotoAtual = "";
    document.getElementById("dragArea").innerHTML = "Arraste a foto capturada aqui";
    document.getElementById("statusLocalizacao").innerText = "";
}

// Carregar Dados Iniciais
if (localStorage.getItem('tema') === 'dark') document.body.classList.add('dark-mode');
salvarERenderizar();
