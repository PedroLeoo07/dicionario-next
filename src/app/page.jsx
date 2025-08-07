'use client';

import axios from 'axios';
import React, { useState, useEffect } from 'react';
import WordStats from '../components/WordStats';

const buscarPalavra = async (palavra) => {
  console.log('🚀 Iniciando busca da palavra:', palavra);
  
  try {
    // Fazer requisição GET
    const response = await axios.get(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${palavra}`
    );
    
    console.log('📊 Status:', response.status);
    console.log('✅ Dados recebidos:', response.data);
    
    // Pegar primeira palavra
    const dados = response.data[0];
    
    // Buscar áudio americano
    const audio = dados.phonetics.find(p => 
      p.audio && p.audio.includes('-us.')
    );
    
    console.log('🎵 Áudio encontrado:', audio?.audio);
    
    return dados;
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    
    // Verificar tipo de erro
    if (error.response?.status === 404) {
      console.log('⚠️ Palavra não encontrada');
    }
    
    throw error;
  }
};

export default function Home() {
  const [palavra, setPalavra] = useState('');
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [historico, setHistorico] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [sugestoes, setSugestoes] = useState(['hello', 'world', 'computer', 'programming', 'language']);
  const [modoEscuro, setModoEscuro] = useState(false);
  const [abaSelecionada, setAbaSelecionada] = useState('historico'); // 'historico' ou 'favoritos'

  // Carregar histórico e favoritos do localStorage
  useEffect(() => {
    const historicoSalvo = localStorage.getItem('dicionario-historico');
    if (historicoSalvo) {
      setHistorico(JSON.parse(historicoSalvo));
    }
    
    const favoritosSalvos = localStorage.getItem('dicionario-favoritos');
    if (favoritosSalvos) {
      setFavoritos(JSON.parse(favoritosSalvos));
    }
    
    const modoSalvo = localStorage.getItem('dicionario-modo-escuro');
    if (modoSalvo) {
      setModoEscuro(JSON.parse(modoSalvo));
    }
  }, []);

  // Salvar no localStorage quando histórico mudar
  useEffect(() => {
    localStorage.setItem('dicionario-historico', JSON.stringify(historico));
  }, [historico]);

  // Salvar favoritos
  useEffect(() => {
    localStorage.setItem('dicionario-favoritos', JSON.stringify(favoritos));
  }, [favoritos]);

  // Salvar modo escuro
  useEffect(() => {
    localStorage.setItem('dicionario-modo-escuro', JSON.stringify(modoEscuro));
  }, [modoEscuro]);

  const handleBuscar = async (palavraBusca = palavra) => {
    if (!palavraBusca.trim()) {
      setErro('Por favor, digite uma palavra');
      return;
    }

    setLoading(true);
    setErro('');
    setResultado(null);

    try {
      const dados = await buscarPalavra(palavraBusca);
      setResultado(dados);
      
      // Adicionar ao histórico
      const novoItem = {
        palavra: dados.word,
        timestamp: new Date().toLocaleString('pt-BR'),
        data: dados
      };
      
      setHistorico(prev => {
        const filtered = prev.filter(item => item.palavra !== dados.word);
        return [novoItem, ...filtered].slice(0, 10); // Manter apenas 10 itens
      });
      
      console.log('✅ Sucesso:', dados.word);
    } catch (erro) {
      setErro(erro.response?.status === 404 ? 'Palavra não encontrada' : 'Erro ao buscar palavra');
      console.log('❌ Falhou:', erro.message);
    } finally {
      setLoading(false);
    }
  };

  const limparHistorico = () => {
    setHistorico([]);
  };

  const limparFavoritos = () => {
    setFavoritos([]);
  };

  const buscarDoHistorico = (item) => {
    setPalavra(item.palavra);
    setResultado(item.data);
    setErro('');
  };

  const toggleFavorito = (palavra, dados) => {
    const jaEhFavorito = favoritos.some(fav => fav.palavra === palavra);
    
    if (jaEhFavorito) {
      setFavoritos(prev => prev.filter(fav => fav.palavra !== palavra));
    } else {
      const novoFavorito = {
        palavra,
        timestamp: new Date().toLocaleString('pt-BR'),
        data: dados
      };
      setFavoritos(prev => [novoFavorito, ...prev]);
    }
  };

  const ehFavorito = (palavra) => {
    return favoritos.some(fav => fav.palavra === palavra);
  };

  const reproduzirAudio = (audioUrl) => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(err => console.log('Erro ao reproduzir áudio:', err));
    }
  };

  // Estilos baseados no modo escuro
  const tema = {
    background: modoEscuro ? '#1a1a1a' : '#ffffff',
    text: modoEscuro ? '#ffffff' : '#333333',
    cardBg: modoEscuro ? '#2d2d2d' : '#f8f9fa',
    border: modoEscuro ? '#444444' : '#ddd',
    inputBg: modoEscuro ? '#333333' : '#ffffff',
    buttonBg: modoEscuro ? '#0056b3' : '#007bff'
  };

  return (
    <div className="theme-transition" style={{ 
      backgroundColor: tema.background, 
      color: tema.text, 
      minHeight: '100vh',
      padding: '20px',
      transition: 'all 0.3s ease'
    }}>
      <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div className="card-hover theme-transition fade-in" style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '30px',
          padding: '20px',
          backgroundColor: tema.cardBg,
          borderRadius: '12px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{ margin: 0, fontSize: '2.5rem', color: '#007bff' }}>
            📚 Dicionário Inteligente
          </h1>
          <button
            className="btn-hover"
            onClick={() => setModoEscuro(!modoEscuro)}
            style={{
              padding: '10px',
              border: 'none',
              borderRadius: '50%',
              backgroundColor: tema.buttonBg,
              color: 'white',
              cursor: 'pointer',
              fontSize: '1.5rem'
            }}
          >
            {modoEscuro ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Área de Busca */}
        <div className="card-hover theme-transition fade-in" style={{ 
          backgroundColor: tema.cardBg,
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <input
              className="theme-transition"
              type="text"
              value={palavra}
              onChange={(e) => setPalavra(e.target.value)}
              placeholder="Digite uma palavra em inglês..."
              style={{
                padding: '12px 16px',
                border: `2px solid ${tema.border}`,
                borderRadius: '8px',
                fontSize: '16px',
                flex: '1',
                minWidth: '250px',
                backgroundColor: tema.inputBg,
                color: tema.text
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleBuscar()}
            />
            <button
              className="btn-hover"
              onClick={() => handleBuscar()}
              disabled={loading}
              style={{
                padding: '12px 24px',
                backgroundColor: loading ? '#ccc' : tema.buttonBg,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                transition: 'background-color 0.3s ease'
              }}
            >
              {loading ? (
                <span>
                  <span className="loading" style={{ display: 'inline-block', marginRight: '8px' }}>🔄</span>
                  Buscando...
                </span>
              ) : '🔍 Buscar'}
            </button>
          </div>

          {/* Sugestões */}
          <div style={{ marginTop: '15px' }}>
            <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>💡 Sugestões:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {sugestoes.map((sugestao, index) => (
                <button
                  key={index}
                  className="btn-hover"
                  onClick={() => {
                    setPalavra(sugestao);
                    handleBuscar(sugestao);
                  }}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: 'transparent',
                    border: `1px solid ${tema.buttonBg}`,
                    borderRadius: '20px',
                    color: tema.buttonBg,
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = tema.buttonBg;
                    e.target.style.color = 'white';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = tema.buttonBg;
                  }}
                >
                  {sugestao}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Erro */}
        {erro && (
          <div className="fade-in" style={{ 
            color: '#dc3545', 
            backgroundColor: modoEscuro ? '#2d1b1b' : '#f8d7da',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #dc3545'
          }}>
            ❌ {erro}
          </div>
        )}

        <div className="flex-container" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {/* Resultado Principal */}
          <div className="main-content" style={{ flex: '2', minWidth: '400px' }}>
            {/* Estatísticas */}
            <WordStats resultado={resultado} tema={tema} />
            
            {resultado && (
              <div className="card-hover theme-transition fade-in" style={{ 
                backgroundColor: tema.cardBg,
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <h2 style={{ margin: 0, fontSize: '2rem', color: tema.buttonBg }}>
                    📖 {resultado.word}
                  </h2>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
                    <button
                      className="btn-hover"
                      onClick={() => toggleFavorito(resultado.word, resultado)}
                      style={{
                        padding: '8px',
                        border: 'none',
                        borderRadius: '50%',
                        backgroundColor: ehFavorito(resultado.word) ? '#ffc107' : tema.buttonBg,
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '1.2rem'
                      }}
                    >
                      {ehFavorito(resultado.word) ? '⭐' : '☆'}
                    </button>
                    {resultado.phonetics && resultado.phonetics.find(p => p.audio) && (
                      <button
                        className="btn-hover pulse"
                        onClick={() => reproduzirAudio(resultado.phonetics.find(p => p.audio)?.audio)}
                        style={{
                          padding: '8px',
                          border: 'none',
                          borderRadius: '50%',
                          backgroundColor: tema.buttonBg,
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '1.2rem'
                        }}
                      >
                        🔊
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Fonética */}
                {resultado.phonetics && resultado.phonetics.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ color: tema.buttonBg, marginBottom: '10px' }}>🔊 Pronúncia:</h3>
                    {resultado.phonetics.map((phonetic, index) => (
                      <div key={index} style={{ 
                        marginBottom: '10px',
                        padding: '10px',
                        backgroundColor: modoEscuro ? '#3d3d3d' : '#f1f3f4',
                        borderRadius: '8px'
                      }}>
                        {phonetic.text && (
                          <span style={{ 
                            fontFamily: 'monospace', 
                            fontSize: '1.1rem',
                            marginRight: '10px'
                          }}>
                            {phonetic.text}
                          </span>
                        )}
                        {phonetic.audio && (
                          <div style={{ marginTop: '8px' }}>
                            <audio controls style={{ width: '100%' }}>
                              <source src={phonetic.audio} type="audio/mpeg" />
                              Seu navegador não suporta áudio.
                            </audio>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Significados */}
                {resultado.meanings && resultado.meanings.length > 0 && (
                  <div>
                    <h3 style={{ color: tema.buttonBg, marginBottom: '15px' }}>📚 Significados:</h3>
                    {resultado.meanings.map((meaning, index) => (
                      <div key={index} style={{ 
                        marginBottom: '20px',
                        padding: '15px',
                        backgroundColor: modoEscuro ? '#3d3d3d' : '#f1f3f4',
                        borderRadius: '8px',
                        borderLeft: `4px solid ${tema.buttonBg}`
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          marginBottom: '10px' 
                        }}>
                          <span style={{
                            backgroundColor: tema.buttonBg,
                            color: 'white',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}>
                            {meaning.partOfSpeech}
                          </span>
                        </div>
                        
                        <div style={{ marginLeft: '0' }}>
                          {meaning.definitions.slice(0, 5).map((def, defIndex) => (
                            <div key={defIndex} style={{ marginBottom: '15px' }}>
                              <div style={{ 
                                fontWeight: 'bold', 
                                marginBottom: '5px',
                                color: tema.text
                              }}>
                                {defIndex + 1}. {def.definition}
                              </div>
                              {def.example && (
                                <div style={{ 
                                  fontStyle: 'italic', 
                                  color: '#666',
                                  marginLeft: '15px',
                                  padding: '8px',
                                  backgroundColor: modoEscuro ? '#2d2d2d' : 'white',
                                  borderRadius: '4px',
                                  borderLeft: '3px solid #28a745'
                                }}>
                                  💬 Exemplo: "{def.example}"
                                </div>
                              )}
                              {def.synonyms && def.synonyms.length > 0 && (
                                <div style={{ 
                                  marginTop: '8px',
                                  marginLeft: '15px'
                                }}>
                                  <strong>📎 Sinônimos:</strong> {def.synonyms.slice(0, 3).join(', ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {meaning.synonyms && meaning.synonyms.length > 0 && (
                          <div style={{ marginTop: '10px', padding: '10px', backgroundColor: modoEscuro ? '#2d2d2d' : 'white', borderRadius: '4px' }}>
                            <strong>🔗 Sinônimos gerais:</strong>
                            <div style={{ marginTop: '5px' }}>
                              {meaning.synonyms.slice(0, 8).map((synonym, synIndex) => (
                                <span
                                  key={synIndex}
                                  onClick={() => {
                                    setPalavra(synonym);
                                    handleBuscar(synonym);
                                  }}
                                  style={{
                                    display: 'inline-block',
                                    margin: '3px',
                                    padding: '4px 8px',
                                    backgroundColor: tema.buttonBg,
                                    color: 'white',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  {synonym}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Origem da palavra */}
                {resultado.origin && (
                  <div style={{ 
                    marginTop: '20px',
                    padding: '15px',
                    backgroundColor: modoEscuro ? '#3d3d3d' : '#e3f2fd',
                    borderRadius: '8px',
                    borderLeft: '4px solid #2196f3'
                  }}>
                    <h4 style={{ color: '#2196f3', marginBottom: '10px' }}>🏛️ Origem:</h4>
                    <p style={{ margin: 0, lineHeight: '1.6' }}>{resultado.origin}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar com Histórico e Favoritos */}
          <div className="sidebar" style={{ flex: '1', minWidth: '250px' }}>
            <div className="card-hover theme-transition fade-in" style={{ 
              backgroundColor: tema.cardBg,
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              position: 'sticky',
              top: '20px'
            }}>
              {/* Abas */}
              <div style={{ 
                display: 'flex',
                marginBottom: '15px',
                borderBottom: `2px solid ${tema.border}`
              }}>
                <button
                  onClick={() => setAbaSelecionada('historico')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: abaSelecionada === 'historico' ? tema.buttonBg : tema.text,
                    borderBottom: abaSelecionada === 'historico' ? `2px solid ${tema.buttonBg}` : 'none',
                    cursor: 'pointer',
                    fontWeight: abaSelecionada === 'historico' ? 'bold' : 'normal'
                  }}
                >
                  📜 Histórico
                </button>
                <button
                  onClick={() => setAbaSelecionada('favoritos')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: abaSelecionada === 'favoritos' ? tema.buttonBg : tema.text,
                    borderBottom: abaSelecionada === 'favoritos' ? `2px solid ${tema.buttonBg}` : 'none',
                    cursor: 'pointer',
                    fontWeight: abaSelecionada === 'favoritos' ? 'bold' : 'normal'
                  }}
                >
                  ⭐ Favoritos
                </button>
              </div>

              {/* Cabeçalho com botão limpar */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <h3 style={{ margin: 0, color: tema.buttonBg }}>
                  {abaSelecionada === 'historico' ? '📜 Histórico' : '⭐ Favoritos'}
                </h3>
                {((abaSelecionada === 'historico' && historico.length > 0) || 
                  (abaSelecionada === 'favoritos' && favoritos.length > 0)) && (
                  <button
                    className="btn-hover"
                    onClick={abaSelecionada === 'historico' ? limparHistorico : limparFavoritos}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    🗑️ Limpar
                  </button>
                )}
              </div>
              
              {/* Lista de itens */}
              {abaSelecionada === 'historico' ? (
                historico.length === 0 ? (
                  <p style={{ 
                    color: '#666', 
                    fontStyle: 'italic',
                    textAlign: 'center',
                    margin: 0
                  }}>
                    Nenhuma palavra pesquisada ainda
                  </p>
                ) : (
                  <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {historico.map((item, index) => (
                      <div
                        key={index}
                        className="btn-hover theme-transition"
                        onClick={() => buscarDoHistorico(item)}
                        style={{
                          padding: '10px',
                          marginBottom: '8px',
                          backgroundColor: modoEscuro ? '#3d3d3d' : '#f1f3f4',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s ease',
                          position: 'relative'
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = tema.buttonBg;
                          e.target.style.color = 'white';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = modoEscuro ? '#3d3d3d' : '#f1f3f4';
                          e.target.style.color = tema.text;
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>{item.palavra}</div>
                        <div style={{ fontSize: '12px', opacity: 0.7 }}>
                          {item.timestamp}
                        </div>
                        {ehFavorito(item.palavra) && (
                          <div style={{ 
                            position: 'absolute', 
                            top: '5px', 
                            right: '5px',
                            fontSize: '12px'
                          }}>
                            ⭐
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                favoritos.length === 0 ? (
                  <p style={{ 
                    color: '#666', 
                    fontStyle: 'italic',
                    textAlign: 'center',
                    margin: 0
                  }}>
                    Nenhuma palavra favoritada ainda
                  </p>
                ) : (
                  <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {favoritos.map((item, index) => (
                      <div
                        key={index}
                        className="btn-hover theme-transition"
                        onClick={() => buscarDoHistorico(item)}
                        style={{
                          padding: '10px',
                          marginBottom: '8px',
                          backgroundColor: modoEscuro ? '#3d3d3d' : '#fff3cd',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s ease',
                          border: '1px solid #ffc107'
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = '#ffc107';
                          e.target.style.color = 'black';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = modoEscuro ? '#3d3d3d' : '#fff3cd';
                          e.target.style.color = tema.text;
                        }}
                      >
                        <div style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                          ⭐ {item.palavra}
                        </div>
                        <div style={{ fontSize: '12px', opacity: 0.7 }}>
                          {item.timestamp}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}