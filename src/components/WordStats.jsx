'use client';

import React from 'react';

const WordStats = ({ resultado, tema }) => {
  if (!resultado) return null;

  const calcularEstatisticas = () => {
    const totalDefinicoes = resultado.meanings?.reduce((acc, meaning) => 
      acc + meaning.definitions.length, 0) || 0;
    
    const totalSinonimos = resultado.meanings?.reduce((acc, meaning) => 
      acc + (meaning.synonyms?.length || 0), 0) || 0;
    
    const tiposGramaticais = resultado.meanings?.map(m => m.partOfSpeech) || [];
    
    const temAudio = resultado.phonetics?.some(p => p.audio) || false;
    
    return {
      totalDefinicoes,
      totalSinonimos,
      tiposGramaticais: tiposGramaticais.length,
      temAudio,
      complexidade: totalDefinicoes > 5 ? 'Alta' : totalDefinicoes > 2 ? 'Média' : 'Baixa'
    };
  };

  const stats = calcularEstatisticas();

  return (
    <div style={{
      backgroundColor: tema.cardBg,
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      border: `2px solid ${tema.buttonBg}`
    }}>
      <h3 style={{ color: tema.buttonBg, marginBottom: '15px', textAlign: 'center' }}>
        📊 Estatísticas da Palavra
      </h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '15px'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '10px',
          backgroundColor: tema.inputBg,
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '5px' }}>📚</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: tema.buttonBg }}>
            {stats.totalDefinicoes}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Definições</div>
        </div>

        <div style={{
          textAlign: 'center',
          padding: '10px',
          backgroundColor: tema.inputBg,
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '5px' }}>🔗</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: tema.buttonBg }}>
            {stats.totalSinonimos}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Sinônimos</div>
        </div>

        <div style={{
          textAlign: 'center',
          padding: '10px',
          backgroundColor: tema.inputBg,
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '5px' }}>⚙️</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: tema.buttonBg }}>
            {stats.tiposGramaticais}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Tipos</div>
        </div>

        <div style={{
          textAlign: 'center',
          padding: '10px',
          backgroundColor: tema.inputBg,
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '5px' }}>
            {stats.temAudio ? '🔊' : '🔇'}
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: tema.buttonBg }}>
            {stats.temAudio ? 'Sim' : 'Não'}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Áudio</div>
        </div>

        <div style={{
          textAlign: 'center',
          padding: '10px',
          backgroundColor: tema.inputBg,
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '5px' }}>
            {stats.complexidade === 'Alta' ? '🔴' : 
             stats.complexidade === 'Média' ? '🟡' : '🟢'}
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: tema.buttonBg }}>
            {stats.complexidade}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Complexidade</div>
        </div>
      </div>
    </div>
  );
};

export default WordStats;
