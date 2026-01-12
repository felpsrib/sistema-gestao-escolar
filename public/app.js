const API = 'http://localhost:3000/api';

function navegar(telaId) {
    document.querySelectorAll('.view').forEach(v => { v.style.display='none'; v.classList.remove('active'); });
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    
    const section = document.getElementById(telaId);
    if(section) {
        section.style.display='block';
        setTimeout(()=>section.classList.add('active'),10);
        if(telaId==='alunos') listarAlunos();
        if(telaId==='professores') listarProfessores();
        if(telaId==='cursos') { listarCursos(); listarDisciplinas(); }
        if(telaId==='turmas') { listarTurmas(); carregarSelectsTurma(); }
        if(telaId==='matriculas') { carregarSelectsMatricula(); listarTurmasParaMatricula(); }
    }
}

// --- ALUNOS ---
async function listarAlunos() {
    const busca = document.getElementById('buscaAluno').value;
    const res = await fetch(`${API}/alunos?busca=${busca||''}`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabAlunos tbody');
    tbody.innerHTML = '';
    dados.forEach(a => {
        tbody.innerHTML += `
            <tr>
                <td>${a.matricula}</td>
                <td>${a.nome}</td>
                <td>${a.email || '-'}</td>
                <td>
                    <button class="btn-primary" style="width:auto; padding:5px 10px;" onclick="prepararEdicao('${a.id}', '${a.nome}', '${a.email}', '${a.endereco}')">✏️</button>
                    <button class="btn-danger" onclick="excluir('alunos', ${a.id})">🗑️</button>
                </td>
            </tr>`;
    });
}
function prepararEdicao(id, nome, email, endereco) {
    document.getElementById('idAluno').value = id;
    document.getElementById('nomeAluno').value = nome;
    document.getElementById('emailAluno').value = email;
    document.getElementById('endAluno').value = endereco;
    const btn = document.getElementById('btnSalvarAluno');
    btn.innerText = "🔄 Atualizar Aluno";
    btn.style.background = "#e6a400";
    document.documentElement.scrollTop = 0;
}
function limparFormAluno() {
    document.getElementById('idAluno').value = '';
    document.getElementById('nomeAluno').value = '';
    document.getElementById('emailAluno').value = '';
    document.getElementById('endAluno').value = '';
    const btn = document.getElementById('btnSalvarAluno');
    btn.innerText = "💾 Salvar Aluno";
    btn.style.background = "";
}
async function salvarAluno() {
    const id = document.getElementById('idAluno').value;
    const nome = document.getElementById('nomeAluno').value;
    const email = document.getElementById('emailAluno').value;
    const endereco = document.getElementById('endAluno').value;
    if(!nome || !email) return alert('Obrigatório');
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API}/alunos/${id}` : `${API}/alunos`;
    await fetch(url, { method: metodo, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ nome, email, endereco }) });
    alert(id ? 'Aluno Atualizado!' : 'Aluno Criado!');
    limparFormAluno();
    listarAlunos();
}

// --- PROFESSORES ---
async function listarProfessores() {
    const res = await fetch(`${API}/professores`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabProf tbody');
    tbody.innerHTML = '';
    dados.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.matricula}</td>
                <td>${p.nome}</td>
                <td>${p.email}</td>
                <td>${p.especialidade}</td>
                <td>
                    <button class="btn-primary" style="width:auto; padding:5px 10px;" onclick="prepararEdicaoProf('${p.id}', '${p.nome}', '${p.email}', '${p.especialidade}')">✏️</button>
                    <button class="btn-danger" onclick="excluir('professores', ${p.id})">🗑️</button>
                </td>
            </tr>`;
    });
}
function prepararEdicaoProf(id, nome, email, especialidade) {
    document.getElementById('idProf').value = id;
    document.getElementById('nomeProf').value = nome;
    document.getElementById('emailProf').value = email;
    document.getElementById('especProf').value = especialidade;
    const btn = document.getElementById('btnSalvarProf');
    btn.innerText = "🔄 Atualizar Prof.";
    btn.style.background = "#e6a400";
    document.documentElement.scrollTop = 0;
}
function limparFormProf() {
    document.getElementById('idProf').value = '';
    document.getElementById('nomeProf').value = '';
    document.getElementById('emailProf').value = '';
    document.getElementById('especProf').value = '';
    const btn = document.getElementById('btnSalvarProf');
    btn.innerText = "💾 Salvar Professor";
    btn.style.background = "";
}
async function salvarProf() {
    const id = document.getElementById('idProf').value;
    const nome = document.getElementById('nomeProf').value;
    const email = document.getElementById('emailProf').value;
    const especialidade = document.getElementById('especProf').value;
    if(!nome) return alert('Nome obrigatório');
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API}/professores/${id}` : `${API}/professores`;
    await fetch(url, { method: metodo, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ nome, email, especialidade }) });
    alert('Salvo!'); 
    limparFormProf();
    listarProfessores();
}

// --- CURSOS & DISCIPLINAS (ATUALIZADO) ---
async function listarCursos() {
    const res = await fetch(`${API}/cursos`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabCursos tbody');
    const sel = document.getElementById('selCursosDisc');
    tbody.innerHTML = ''; sel.innerHTML = '<option value="">Selecione...</option>';
    dados.forEach(c => {
        // Agora com botão de excluir
        tbody.innerHTML += `
        <tr>
            <td>${c.nome}</td>
            <td><button class="btn-danger" onclick="excluir('cursos', ${c.id})">🗑️</button></td>
        </tr>`;
        sel.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
    });
}
async function salvarCurso() {
    const nome = document.getElementById('nomeCurso').value;
    if(!nome) return alert('Nome obrigatório');
    await fetch(`${API}/cursos`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ nome }) });
    listarCursos();
}
async function listarDisciplinas() {
    const res = await fetch(`${API}/disciplinas`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabDisc tbody');
    tbody.innerHTML = '';
    dados.forEach(d => tbody.innerHTML += `<tr><td>${d.nome}</td><td>${d.nome_curso || '-'}</td><td><button class="btn-danger" onclick="excluir('disciplinas', ${d.id})">🗑️</button></td></tr>`);
}
async function salvarDisc() {
    const nome = document.getElementById('nomeDisc').value;
    const curso_id = document.getElementById('selCursosDisc').value;
    if(!curso_id) return alert('Selecione o curso');
    await fetch(`${API}/disciplinas`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ nome, curso_id }) });
    listarDisciplinas();
}

// --- TURMAS ---
async function carregarSelectsTurma() {
    let res = await fetch(`${API}/disciplinas`);
    let disc = await res.json();
    let selD = document.getElementById('selDiscTurma');
    selD.innerHTML = '<option>Disciplina...</option>';
    disc.forEach(d => selD.innerHTML += `<option value="${d.id}">${d.nome}</option>`);
    res = await fetch(`${API}/professores`);
    let prof = await res.json();
    let selP = document.getElementById('selProfTurma');
    selP.innerHTML = '<option>Professor...</option>';
    prof.forEach(p => selP.innerHTML += `<option value="${p.id}">${p.nome}</option>`);
}
async function listarTurmas() {
    const res = await fetch(`${API}/turmas`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabTurmas tbody');
    tbody.innerHTML = '';
    dados.forEach(t => {
        tbody.innerHTML += `<tr><td>${t.codigo}</td><td>${t.disciplina}</td><td>${t.professor}</td><td><button class="btn-danger" onclick="excluir('turmas', ${t.id})">🗑️</button></td></tr>`;
    });
}
async function salvarTurma() {
    const codigo = document.getElementById('codTurma').value;
    const ano_semestre = document.getElementById('semestreTurma').value;
    const disciplina_id = document.getElementById('selDiscTurma').value;
    const professor_id = document.getElementById('selProfTurma').value;
    const turno = document.getElementById('turnoTurma').value;
    const capacidade = document.getElementById('capTurma').value;
    await fetch(`${API}/turmas`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ codigo, ano_semestre, disciplina_id, professor_id, turno, capacidade }) });
    alert('Turma criada!'); listarTurmas();
}

// --- MATRÍCULAS ---
async function carregarSelectsMatricula() {
    let res = await fetch(`${API}/alunos`);
    let alunos = await res.json();
    let selA = document.getElementById('selAlunoMatricula');
    selA.innerHTML = '<option>Aluno...</option>';
    alunos.forEach(a => selA.innerHTML += `<option value="${a.id}">${a.nome}</option>`);
    res = await fetch(`${API}/turmas`);
    let turmas = await res.json();
    let selT = document.getElementById('selTurmaMatricula');
    selT.innerHTML = '<option>Turma...</option>';
    turmas.forEach(t => selT.innerHTML += `<option value="${t.id}">${t.codigo} - ${t.disciplina}</option>`);
}
async function realizarMatricula() {
    const aluno_id = document.getElementById('selAlunoMatricula').value;
    const turma_id = document.getElementById('selTurmaMatricula').value;
    const res = await fetch(`${API}/matriculas`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ aluno_id, turma_id }) });
    if(res.ok) alert('Matriculado!');
    else alert('Erro: Aluno já matriculado.');
}
async function listarTurmasParaMatricula() {
    const res = await fetch(`${API}/turmas`);
    const dados = await res.json();
    const tbody = document.querySelector('#tabTurmasMatricula tbody');
    tbody.innerHTML = '';
    dados.forEach(t => tbody.innerHTML += `<tr><td>${t.codigo} - ${t.disciplina}</td><td><button class="btn-primary" onclick="verAlunos(${t.id})">📋 Ver Lista</button></td></tr>`);
}
async function verAlunos(turmaId) {
    const res = await fetch(`${API}/turmas/${turmaId}/alunos`);
    const alunos = await res.json();
    let txt = `Alunos:\n\n`;
    if(alunos.length === 0) txt += "Nenhum aluno.";
    alunos.forEach((a, index) => {
        txt += `[${index + 1}] ${a.nome} (${a.email}) - Status: ${a.situacao}\n`;
    });
    const opcao = prompt(txt + "\n\nPara CANCELAR uma matrícula, digite o número do aluno (Ex: 1) e dê OK.");
    if(opcao) {
        const idx = parseInt(opcao) - 1;
        if(alunos[idx]) {
            if(confirm(`Cancelar matrícula de ${alunos[idx].nome}?`)) {
                await fetch(`${API}/matriculas/${alunos[idx].matricula_id}/cancelar`, { method: 'PUT' });
                alert("Cancelada!");
            }
        }
    }
}

// --- GENÉRICO (EXCLUIR) ---
async function excluir(rota, id) {
    if(confirm('Tem certeza? Isso pode apagar dados vinculados!')) {
        await fetch(`${API}/${rota}/${id}`, { method: 'DELETE' });
        const tela = document.querySelector('.view.active').id;
        navegar(tela);
    }
}

document.addEventListener('DOMContentLoaded', () => navegar('alunos'));