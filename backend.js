const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

const db = new sqlite3.Database('./sistema_escolar_v2.db', (err) => {
    if (err) console.error(err.message);
    else {
        console.log('✅ Banco conectado.');
        db.run("PRAGMA foreign_keys = ON");
    }
});

function gerarMatricula() {
    const numero = Math.floor(100000 + Math.random() * 900000);
    return numero.toString();
}

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS alunos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, matricula TEXT UNIQUE, email TEXT, endereco TEXT, situacao TEXT DEFAULT 'Ativo')`);
    db.run(`CREATE TABLE IF NOT EXISTS professores (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, matricula TEXT UNIQUE, email TEXT, especialidade TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS cursos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS disciplinas (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, curso_id INTEGER, FOREIGN KEY(curso_id) REFERENCES cursos(id) ON DELETE CASCADE)`);
    db.run(`CREATE TABLE IF NOT EXISTS turmas (id INTEGER PRIMARY KEY AUTOINCREMENT, codigo TEXT, ano_semestre TEXT, turno TEXT, capacidade INTEGER, disciplina_id INTEGER, professor_id INTEGER, FOREIGN KEY(disciplina_id) REFERENCES disciplinas(id), FOREIGN KEY(professor_id) REFERENCES professores(id) ON DELETE CASCADE)`);
    db.run(`CREATE TABLE IF NOT EXISTS matriculas (id INTEGER PRIMARY KEY AUTOINCREMENT, aluno_id INTEGER, turma_id INTEGER, data_matricula DATE DEFAULT CURRENT_DATE, situacao TEXT DEFAULT 'Matriculado', FOREIGN KEY(aluno_id) REFERENCES alunos(id), FOREIGN KEY(turma_id) REFERENCES turmas(id) ON DELETE CASCADE)`);
});

// --- ROTAS API ---

// 1. ALUNOS
app.get('/api/alunos', (req, res) => {
    const busca = req.query.busca ? `%${req.query.busca}%` : '%';
    db.all("SELECT * FROM alunos WHERE nome LIKE ? OR matricula LIKE ?", [busca, busca], (err, rows) => res.json(rows || []));
});
app.post('/api/alunos', (req, res) => {
    const { nome, email, endereco } = req.body;
    const matricula = gerarMatricula(); 
    db.run("INSERT INTO alunos (nome, matricula, email, endereco) VALUES (?,?,?,?)", [nome, matricula, email, endereco], function(err) {
        if(err) return res.status(500).json(err);
        res.json({ id: this.lastID, matricula });
    });
});
app.put('/api/alunos/:id', (req, res) => {
    const { nome, email, endereco } = req.body;
    db.run("UPDATE alunos SET nome=?, email=?, endereco=? WHERE id=?", [nome, email, endereco, req.params.id], function(err) {
        if(err) return res.status(500).json(err);
        res.json({ changes: this.changes });
    });
});
app.delete('/api/alunos/:id', (req, res) => db.run("DELETE FROM alunos WHERE id=?", req.params.id, () => res.json({ok: true})));


// 2. PROFESSORES
app.get('/api/professores', (req, res) => db.all("SELECT * FROM professores", [], (err, rows) => res.json(rows || [])));
app.post('/api/professores', (req, res) => {
    const { nome, email, especialidade } = req.body;
    const matricula = gerarMatricula();
    db.run("INSERT INTO professores (nome, matricula, email, especialidade) VALUES (?,?,?,?)", [nome, matricula, email, especialidade], function(err) {
        if(err) return res.status(500).json(err);
        res.json({ id: this.lastID, matricula });
    });
});
app.put('/api/professores/:id', (req, res) => {
    const { nome, email, especialidade } = req.body;
    db.run("UPDATE professores SET nome=?, email=?, especialidade=? WHERE id=?", [nome, email, especialidade, req.params.id], function(err) {
        if(err) return res.status(500).json(err);
        res.json({ changes: this.changes });
    });
});
app.delete('/api/professores/:id', (req, res) => db.run("DELETE FROM professores WHERE id=?", req.params.id, () => res.json({ok: true})));


// 3. CURSOS & DISCIPLINAS
app.get('/api/cursos', (req, res) => db.all("SELECT * FROM cursos", [], (err, rows) => res.json(rows || [])));
app.post('/api/cursos', (req, res) => db.run("INSERT INTO cursos (nome) VALUES (?)", [req.body.nome], function() { res.json({id: this.lastID}); }));
// --- ROTA DE EXCLUIR CURSO (NOVA) ---
app.delete('/api/cursos/:id', (req, res) => db.run("DELETE FROM cursos WHERE id=?", req.params.id, () => res.json({ok: true})));

app.get('/api/disciplinas', (req, res) => {
    db.all("SELECT d.*, c.nome as nome_curso FROM disciplinas d LEFT JOIN cursos c ON d.curso_id = c.id", [], (err, rows) => res.json(rows || []));
});
app.post('/api/disciplinas', (req, res) => {
    db.run("INSERT INTO disciplinas (nome, curso_id) VALUES (?,?)", [req.body.nome, req.body.curso_id], function() { res.json({id: this.lastID}); });
});
app.delete('/api/disciplinas/:id', (req, res) => db.run("DELETE FROM disciplinas WHERE id=?", req.params.id, () => res.json({ok: true})));


// 4. TURMAS
app.get('/api/turmas', (req, res) => {
    const sql = `SELECT t.*, d.nome as disciplina, p.nome as professor FROM turmas t LEFT JOIN disciplinas d ON t.disciplina_id=d.id LEFT JOIN professores p ON t.professor_id=p.id`;
    db.all(sql, [], (err, rows) => res.json(rows || []));
});
app.post('/api/turmas', (req, res) => {
    const { codigo, ano_semestre, turno, capacidade, disciplina_id, professor_id } = req.body;
    db.run("INSERT INTO turmas (codigo, ano_semestre, turno, capacidade, disciplina_id, professor_id) VALUES (?,?,?,?,?,?)", 
        [codigo, ano_semestre, turno, capacidade, disciplina_id, professor_id], function() { res.json({id: this.lastID}); });
});
app.delete('/api/turmas/:id', (req, res) => db.run("DELETE FROM turmas WHERE id=?", req.params.id, () => res.json({ok: true})));


// 5. MATRÍCULAS
app.post('/api/matriculas', (req, res) => {
    const { aluno_id, turma_id } = req.body;
    db.get("SELECT * FROM matriculas WHERE aluno_id=? AND turma_id=?", [aluno_id, turma_id], (err, row) => {
        if(row) return res.status(400).json({error: "Aluno já matriculado nesta turma"});
        db.run("INSERT INTO matriculas (aluno_id, turma_id) VALUES (?,?)", [aluno_id, turma_id], function(err) {
            if(err) return res.status(500).json({error: err.message});
            res.json({id: this.lastID});
        });
    });
});
app.get('/api/turmas/:id/alunos', (req, res) => {
    const sql = `SELECT m.id as matricula_id, a.nome, a.matricula, a.email, m.situacao FROM matriculas m JOIN alunos a ON m.aluno_id = a.id WHERE m.turma_id = ?`;
    db.all(sql, [req.params.id], (err, rows) => res.json(rows || []));
});
app.put('/api/matriculas/:id/cancelar', (req, res) => {
    db.run("UPDATE matriculas SET situacao='Cancelado' WHERE id=?", [req.params.id], function() { res.json({ok: true}); });
});

app.listen(3000, () => console.log('🔥 Backend MK6 (Exclusão Curso + Horários) rodando!'));