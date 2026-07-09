import { useState, useEffect } from 'react';

// Definimos a URL base para facilitar futuras mudanças
const API_URL = "https://api-auditoria-fmhi.onrender.com/api/auditoria";

function App() {
  const [notas, setNotas] = useState([]);
  
  const [nomeItem, setNomeItem] = useState('');
  const [valorItem, setValorItem] = useState('');
  const [idEmEdicao, setIdEmEdicao] = useState(null); 

  const buscarNotas = () => {
    fetch(API_URL)
      .then(resposta => resposta.json())
      .then(dados => setNotas(dados))
      .catch(erro => console.error("Erro:", erro));
  };

  useEffect(() => {
    buscarNotas();
  }, []);

  const salvarNota = (evento) => {
    evento.preventDefault();
    const dadosNota = { item: nomeItem, valor: parseFloat(valorItem) };

    if (idEmEdicao) {
      // MODO EDIÇÃO (PUT)
      fetch(`${API_URL}/${idEmEdicao}`, {
        method: 'PUT',
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(dadosNota)
      })
      .then(() => {
        buscarNotas(); 
        cancelarEdicao();
      });
    } else {
      // MODO CRIAÇÃO (POST)
      fetch(API_URL, {
        method: 'POST',
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(dadosNota)
      })
      .then(() => {
        buscarNotas();
        cancelarEdicao(); 
      });
    }
  };
  const deletarNota = (id) => {
    fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })
    .then(() => buscarNotas())
    .catch(erro => console.error("Erro ao apagar:", erro));
  };

  const prepararEdicao = (nota) => {
    setNomeItem(nota.item);
    setValorItem(nota.valor);
    setIdEmEdicao(nota.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setNomeItem('');
    setValorItem('');
    setIdEmEdicao(null);
  };

  return (
    // ... (o restante do seu JSX permanece igual)
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '700px' }}>
      <h1>Painel de Auditoria de Notas Fiscais</h1>
      <form onSubmit={salvarNota} style={{ marginBottom: '20px', padding: '15px', backgroundColor: idEmEdicao ? '#fff3cd' : '#f5f5f5', borderRadius: '8px', border: idEmEdicao ? '1px solid #ffe69c' : 'none' }}>
        <h3>{idEmEdicao ? "✏️ Editar Nota" : "Inserir Nova Nota"}</h3>
        <input type="text" placeholder="Qual é o item?" value={nomeItem} onChange={(e) => setNomeItem(e.target.value)} required style={{ marginRight: '10px', padding: '8px', width: '250px' }} />
        <input type="number" placeholder="Valor (R$)" value={valorItem} onChange={(e) => setValorItem(e.target.value)} required style={{ marginRight: '10px', padding: '8px', width: '120px' }} />
        <button type="submit" style={{ padding: '8px 15px', cursor: 'pointer', backgroundColor: idEmEdicao ? '#ffc107' : '#007bff', color: idEmEdicao ? '#000' : '#fff', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>
          {idEmEdicao ? "Guardar Alterações" : "Enviar para Auditoria"}
        </button>
        {idEmEdicao && <button type="button" onClick={cancelarEdicao} style={{ marginLeft: '10px', padding: '8px 15px', cursor: 'pointer', backgroundColor: '#6c757d', color: '#fff', border: 'none', borderRadius: '5px' }}>Cancelar</button>}
      </form>
      {/* ... (o resto da sua renderização) */}
      {notas.length === 0 ? <p>Sem notas ou a procurar dados na base...</p> : 
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {notas.map((nota) => (
          <li key={nota.id} style={{ marginBottom: '15px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><strong>{nota.item}</strong> (R$ {nota.valor})</span>
            <div>
              <span style={{ padding: '5px 10px', marginRight: '15px', backgroundColor: nota.status === 'Em Revisão' ? '#ffcccc' : '#ccffcc', borderRadius: '5px', fontWeight: 'bold' }}>{nota.status}</span>
              <button onClick={() => prepararEdicao(nota)} style={{ padding: '5px 10px', marginRight: '10px', cursor: 'pointer', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>✏️ Editar</button>
              <button onClick={() => deletarNota(nota.id)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>X</button>
            </div>
          </li>
        ))}
      </ul>}
    </div>
  );
}

export default App;