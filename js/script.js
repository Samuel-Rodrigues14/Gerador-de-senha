function gerarSenha(){
    const tamanhoSenha = Number(document.getElementById("tamanho").value);
    if(!Number.isInteger(tamanhoSenha) || tamanhoSenha < 4 || tamanhoSenha > 32){
        alert("Escolha um tamanho entre 4 e 32 caracteres.");
        return;
    }

    const incluirNome = document.getElementById("incluirNome").checked;
    const nome = incluirNome ? Array.from(document.getElementById("nome").value.trim()) : [];
    if(incluirNome && nome.length === 0){
        alert("Digite um nome para incluí-lo na senha.");
        return;
    }
    if(nome.length > tamanhoSenha){
        alert("O nome não pode ser maior que o tamanho da senha.");
        return;
    }

    if(!window.crypto || typeof window.crypto.getRandomValues !== "function"){
        alert("Este navegador não oferece suporte à geração segura de senhas.");
        return;
    }

    const grupos = [];
    if(document.getElementById("maiusculas").checked){
        grupos.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    }
    if(document.getElementById("minusculas").checked){
        grupos.push("abcdefghijklmnopqrstuvwxyz");
    }
    if(document.getElementById("numeros").checked){
        grupos.push("0123456789");
    }
    if(document.getElementById("simbolos").checked){
        grupos.push("!@#$%^&*()");
    }

    const tamanhoAleatorio = tamanhoSenha - nome.length;
    if(grupos.length === 0){
        alert("Selecione pelo menos um tipo de caractere.");
        return;
    }
    if(tamanhoAleatorio < grupos.length){
        alert("A senha precisa ter espaço para o nome e para todos os tipos de caracteres selecionados.");
        return;
    }

    const caracteres = grupos.join("");
    const caracteresAleatorios = grupos.map(grupo => grupo[obterIndiceAleatorio(grupo.length)]);
    while(caracteresAleatorios.length < tamanhoAleatorio){
        caracteresAleatorios.push(caracteres[obterIndiceAleatorio(caracteres.length)]);
    }

    for(let i = caracteresAleatorios.length - 1; i > 0; i--){
        const j = obterIndiceAleatorio(i + 1);
        [caracteresAleatorios[i], caracteresAleatorios[j]] =
            [caracteresAleatorios[j], caracteresAleatorios[i]];
    }

    const posicaoNome = obterIndiceAleatorio(caracteresAleatorios.length + 1);
    const senha = [
        ...caracteresAleatorios.slice(0, posicaoNome),
        ...nome,
        ...caracteresAleatorios.slice(posicaoNome)
    ];
    const senhaGerada = senha.join("");
    document.getElementById("senha").textContent = senhaGerada;
    atualizarForca(caracteresAleatorios.length * Math.log2(caracteres.length));
}

function obterIndiceAleatorio(limite){
    const valores = new Uint32Array(1);
    const maximoAceito = Math.floor(0x100000000 / limite) * limite;
    do{
        window.crypto.getRandomValues(valores);
    }while(valores[0] >= maximoAceito);
    return valores[0] % limite;
}

function atualizarForca(entropia){
    const niveis = [
        {nome: "Muito fraca", limite: 28},
        {nome: "Fraca", limite: 40},
        {nome: "Moderada", limite: 60},
        {nome: "Forte", limite: 80},
        {nome: "Extra forte", limite: Infinity}
    ];
    const nivel = niveis.findIndex(item => entropia < item.limite) + 1;
    const nome = niveis[nivel - 1].nome;
    const barra = document.getElementById("barra-forca");

    document.getElementById("forca").textContent = nome;
    barra.setAttribute("aria-valuenow", nivel);
    barra.setAttribute("aria-valuetext", nome);
    barra.querySelectorAll(".nivel-forca").forEach((elemento, indice) => {
        elemento.classList.toggle("ativo", indice < nivel);
    });
}