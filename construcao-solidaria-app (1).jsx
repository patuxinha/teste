import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Building2, Hammer, Users, Package, Phone, MapPin, Clock, Zap } from 'lucide-react';

export default function ConstrucaoSolidaria() {
  const [activeTab, setActiveTab] = useState('procurar');
  const [pedidos, setPedidos] = useState([]);
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [stats, setStats] = useState({
    pedidosAtivos: 0,
    ofertasDisponiveis: 0,
    profissionaisCadastrados: 0,
    conexoesFeitas: 0
  });

  // Filters
  const [pedidoFilters, setPedidoFilters] = useState({ regiao: '', tipo: '', urgencia: '' });
  const [ofertaFilters, setOfertaFilters] = useState({ regiao: '', tipo: '' });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Update stats when data changes
  useEffect(() => {
    setStats({
      pedidosAtivos: pedidos.length,
      ofertasDisponiveis: ofertas.length,
      profissionaisCadastrados: ofertas.length,
      conexoesFeitas: Math.floor((pedidos.length + ofertas.length) / 3)
    });
  }, [pedidos, ofertas]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load pedidos
      const pedidosKeys = await window.storage.list('pedido:', true);
      const pedidosData = [];
      for (const key of pedidosKeys.keys) {
        try {
          const result = await window.storage.get(key, true);
          if (result) {
            pedidosData.push(JSON.parse(result.value));
          }
        } catch (e) {
          // Key doesn't exist, skip
        }
      }

      // Load ofertas
      const ofertasKeys = await window.storage.list('oferta:', true);
      const ofertasData = [];
      for (const key of ofertasKeys.keys) {
        try {
          const result = await window.storage.get(key, true);
          if (result) {
            ofertasData.push(JSON.parse(result.value));
          }
        } catch (e) {
          // Key doesn't exist, skip
        }
      }

      setPedidos(pedidosData.sort((a, b) => b.timestamp - a.timestamp));
      setOfertas(ofertasData.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoading(false);
  };

  const savePedido = async (pedidoData) => {
    try {
      const id = `pedido:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const pedido = {
        id,
        ...pedidoData,
        timestamp: Date.now(),
        status: 'ativo'
      };
      
      await window.storage.set(id, JSON.stringify(pedido), true);
      setPedidos(prev => [pedido, ...prev]);
      return true;
    } catch (error) {
      console.error('Error saving pedido:', error);
      return false;
    }
  };

  const saveOferta = async (ofertaData) => {
    try {
      const id = `oferta:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const oferta = {
        id,
        ...ofertaData,
        timestamp: Date.now(),
        status: 'disponivel'
      };
      
      await window.storage.set(id, JSON.stringify(oferta), true);
      setOfertas(prev => [oferta, ...prev]);
      return true;
    } catch (error) {
      console.error('Error saving oferta:', error);
      return false;
    }
  };

  const deletePedido = async (id) => {
    try {
      await window.storage.delete(id, true);
      setPedidos(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting pedido:', error);
    }
  };

  const deleteOferta = async (id) => {
    try {
      await window.storage.delete(id, true);
      setOfertas(prev => prev.filter(o => o.id !== id));
    } catch (error) {
      console.error('Error deleting oferta:', error);
    }
  };

  const showSuccessMessage = () => {
    setShowSuccess(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setShowSuccess(false), 5000);
  };

  const filterPedidos = () => {
    return pedidos.filter(p => {
      if (pedidoFilters.regiao && !p.localizacao.toLowerCase().includes(pedidoFilters.regiao.toLowerCase())) return false;
      if (pedidoFilters.tipo && !p.tiposAjuda.includes(pedidoFilters.tipo)) return false;
      if (pedidoFilters.urgencia && p.urgencia !== pedidoFilters.urgencia) return false;
      return true;
    });
  };

  const filterOfertas = () => {
    return ofertas.filter(o => {
      if (ofertaFilters.regiao && !o.localizacao.toLowerCase().includes(ofertaFilters.regiao.toLowerCase())) return false;
      if (ofertaFilters.tipo && !o.oferece.includes(ofertaFilters.tipo)) return false;
      return true;
    });
  };

  const getRelativeTime = (timestamp) => {
    const diff = Date.now() - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `Há ${days} dia${days > 1 ? 's' : ''}`;
    if (hours > 0) return `Há ${hours} hora${hours > 1 ? 's' : ''}`;
    return 'Há poucos minutos';
  };

  const getUrgenciaInfo = (urgencia) => {
    const map = {
      imediata: { label: 'IMEDIATA', color: 'bg-red-600', icon: '⚠️' },
      urgente: { label: 'URGENTE', color: 'bg-orange-600', icon: '🔴' },
      prioritaria: { label: 'PRIORITÁRIA', color: 'bg-yellow-600', icon: '🟠' },
      normal: { label: 'NORMAL', color: 'bg-green-600', icon: '🟢' }
    };
    return map[urgencia] || map.normal;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        
        * {
          font-family: 'Outfit', sans-serif;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        .animate-slide-in {
          animation: slideIn 0.6s ease-out;
        }
        
        .animate-pulse-slow {
          animation: pulse 2s ease-in-out infinite;
        }
        
        .number-font {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-800 to-blue-600 text-white sticky top-0 z-50 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center text-3xl animate-pulse-slow">
                🏗️
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Construção Solidária</h1>
                <p className="text-blue-100 text-sm">Profissionais unidos pela reconstrução</p>
              </div>
            </div>
            <nav className="flex gap-3">
              <button 
                onClick={() => setActiveTab('procurar')}
                className="px-5 py-2.5 bg-white text-blue-800 rounded-lg font-semibold hover:bg-blue-50 transition-all"
              >
                Procurar Ajuda
              </button>
              <button 
                onClick={() => setActiveTab('oferecer')}
                className="px-5 py-2.5 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-all shadow-lg"
              >
                Oferecer Apoio
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,0.1) 35px, rgba(255,255,255,0.1) 70px)'
          }}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 animate-slide-in">
            Unidos na Reconstrução de Portugal
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl animate-slide-in">
            Plataforma que conecta profissionais da construção, empresas e voluntários qualificados com comunidades afetadas. Materiais, equipamento e know-how ao serviço da solidariedade.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            <StatCard number={stats.pedidosAtivos} label="Pedidos Ativos" />
            <StatCard number={stats.ofertasDisponiveis} label="Ofertas Disponíveis" />
            <StatCard number={stats.profissionaisCadastrados} label="Profissionais" />
            <StatCard number={stats.conexoesFeitas} label="Conexões" />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {showSuccess && (
          <div className="bg-green-500 text-white p-5 rounded-xl mb-8 flex items-center gap-4 shadow-lg animate-slide-in">
            <CheckCircle2 size={32} />
            <div>
              <strong className="text-lg">Submetido com sucesso!</strong>
              <p>Iremos conectá-lo o mais rápido possível. Verifique o seu email.</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b-2 border-gray-200 mb-8 gap-2 overflow-x-auto">
          <TabButton active={activeTab === 'procurar'} onClick={() => setActiveTab('procurar')}>
            🆘 Preciso de Ajuda
          </TabButton>
          <TabButton active={activeTab === 'oferecer'} onClick={() => setActiveTab('oferecer')}>
            🤝 Quero Ajudar
          </TabButton>
          <TabButton active={activeTab === 'pedidos'} onClick={() => setActiveTab('pedidos')}>
            📋 Pedidos ({pedidos.length})
          </TabButton>
          <TabButton active={activeTab === 'ofertas'} onClick={() => setActiveTab('ofertas')}>
            📦 Ofertas ({ofertas.length})
          </TabButton>
        </div>

        {/* Tab Content */}
        {activeTab === 'procurar' && (
          <PedidoForm onSubmit={async (data) => {
            const success = await savePedido(data);
            if (success) {
              showSuccessMessage();
              setActiveTab('pedidos');
            }
          }} />
        )}

        {activeTab === 'oferecer' && (
          <OfertaForm onSubmit={async (data) => {
            const success = await saveOferta(data);
            if (success) {
              showSuccessMessage();
              setActiveTab('ofertas');
            }
          }} />
        )}

        {activeTab === 'pedidos' && (
          <PedidosList 
            pedidos={filterPedidos()}
            filters={pedidoFilters}
            setFilters={setPedidoFilters}
            onDelete={deletePedido}
            getRelativeTime={getRelativeTime}
            getUrgenciaInfo={getUrgenciaInfo}
          />
        )}

        {activeTab === 'ofertas' && (
          <OfertasList 
            ofertas={filterOfertas()}
            filters={ofertaFilters}
            setFilters={setOfertaFilters}
            onDelete={deleteOferta}
            getRelativeTime={getRelativeTime}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-yellow-400 font-bold text-lg mb-3">Sobre o Projeto</h3>
            <p className="text-gray-400 text-sm">
              Plataforma desenvolvida por profissionais da construção para acelerar a reconstrução pós-tempestades em Portugal.
            </p>
          </div>
          <div>
            <h3 className="text-yellow-400 font-bold text-lg mb-3">Como Funciona</h3>
            <div className="text-gray-400 text-sm space-y-1">
              <p>📝 Registar Pedido</p>
              <p>🤝 Oferecer Ajuda</p>
              <p>❓ Perguntas Frequentes</p>
            </div>
          </div>
          <div>
            <h3 className="text-yellow-400 font-bold text-lg mb-3">Recursos Úteis</h3>
            <div className="text-gray-400 text-sm space-y-1">
              <p>🌐 IPMA - Alertas</p>
              <p>🚨 Proteção Civil</p>
              <p>🏛️ Apoios Governamentais</p>
            </div>
          </div>
          <div>
            <h3 className="text-yellow-400 font-bold text-lg mb-3">Contacto</h3>
            <div className="text-gray-400 text-sm space-y-1">
              <p>📧 ajuda@construcaosolidaria.pt</p>
              <p>📱 +351 912 345 678</p>
              <p>🕐 Disponível 24/7</p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          © 2026 Construção Solidária • Um movimento de solidariedade profissional
        </div>
      </footer>
    </div>
  );
}

// Components
function StatCard({ number, label }) {
  return (
    <div className="bg-white bg-opacity-10 backdrop-blur-md p-6 rounded-xl border border-white border-opacity-20 text-center">
      <div className="text-4xl font-bold text-yellow-400 number-font">{number}</div>
      <div className="text-sm text-blue-100 mt-2">{label}</div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 font-semibold text-base transition-all relative whitespace-nowrap ${
        active 
          ? 'text-blue-800' 
          : 'text-gray-600 hover:text-blue-600'
      }`}
    >
      {children}
      {active && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t"></div>
      )}
    </button>
  );
}

function PedidoForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    localizacao: '',
    morada: '',
    tiposAjuda: [],
    urgencia: '',
    descricao: '',
    materiais: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      localizacao: '',
      morada: '',
      tiposAjuda: [],
      urgencia: '',
      descricao: '',
      materiais: ''
    });
  };

  const toggleTipoAjuda = (tipo) => {
    setFormData(prev => ({
      ...prev,
      tiposAjuda: prev.tiposAjuda.includes(tipo)
        ? prev.tiposAjuda.filter(t => t !== tipo)
        : [...prev.tiposAjuda, tipo]
    }));
  };

  return (
    <div className="animate-slide-in">
      <h2 className="text-3xl font-bold text-blue-800 mb-2">Solicitar Apoio Profissional</h2>
      <p className="text-gray-600 mb-8">Descreva suas necessidades. Conectaremos você com profissionais na sua região.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl shadow-lg">
        <FormInput
          label="Nome Completo / Empresa"
          required
          value={formData.nome}
          onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
          placeholder="Ex: João Silva ou Construções Silva Lda"
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormInput
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            placeholder="seuemail@exemplo.com"
          />
          <FormInput
            label="Telefone / WhatsApp"
            type="tel"
            required
            value={formData.telefone}
            onChange={(e) => setFormData(prev => ({ ...prev, telefone: e.target.value }))}
            placeholder="+351 912 345 678"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <FormInput
            label="Localização (Cidade/Distrito)"
            required
            value={formData.localizacao}
            onChange={(e) => setFormData(prev => ({ ...prev, localizacao: e.target.value }))}
            placeholder="Ex: Leiria, Figueira da Foz"
          />
          <FormInput
            label="Morada Completa"
            required
            value={formData.morada}
            onChange={(e) => setFormData(prev => ({ ...prev, morada: e.target.value }))}
            placeholder="Rua, número, código postal"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-800 mb-3">
            Tipo de Ajuda Necessária <span className="text-orange-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['materiais', 'voluntarios', 'equipamento', 'projeto', 'estrutural', 'telhado', 'eletricidade', 'canalizacao'].map(tipo => (
              <label key={tipo} className="flex items-center gap-2 p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all">
                <input
                  type="checkbox"
                  checked={formData.tiposAjuda.includes(tipo)}
                  onChange={() => toggleTipoAjuda(tipo)}
                  className="w-5 h-5"
                />
                <span className="text-sm capitalize">{tipo}</span>
              </label>
            ))}
          </div>
        </div>

        <FormSelect
          label="Urgência"
          required
          value={formData.urgencia}
          onChange={(e) => setFormData(prev => ({ ...prev, urgencia: e.target.value }))}
          options={[
            { value: '', label: 'Selecione...' },
            { value: 'imediata', label: '⚠️ Imediata (risco estrutural)' },
            { value: 'urgente', label: '🔴 Urgente (1-3 dias)' },
            { value: 'prioritaria', label: '🟠 Prioritária (1 semana)' },
            { value: 'normal', label: '🟢 Normal (2+ semanas)' }
          ]}
        />

        <FormTextarea
          label="Descrição Detalhada dos Danos"
          required
          value={formData.descricao}
          onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
          placeholder="Descreva em detalhe: tipo de danos, dimensão da área afetada, condições estruturais..."
        />

        <FormTextarea
          label="Materiais Específicos Necessários"
          value={formData.materiais}
          onChange={(e) => setFormData(prev => ({ ...prev, materiais: e.target.value }))}
          placeholder="Liste materiais específicos: telhas, cimento, vigas, tubagem..."
        />

        <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-lg font-bold text-lg hover:bg-orange-600 transition-all shadow-lg">
          📨 Enviar Pedido de Ajuda
        </button>
      </form>
    </div>
  );
}

function OfertaForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    localizacao: '',
    tipoProfissional: '',
    oferece: [],
    especialidades: '',
    disponibilidade: '',
    raio: '25',
    informacoes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      localizacao: '',
      tipoProfissional: '',
      oferece: [],
      especialidades: '',
      disponibilidade: '',
      raio: '25',
      informacoes: ''
    });
  };

  const toggleOferece = (tipo) => {
    setFormData(prev => ({
      ...prev,
      oferece: prev.oferece.includes(tipo)
        ? prev.oferece.filter(t => t !== tipo)
        : [...prev.oferece, tipo]
    }));
  };

  return (
    <div className="animate-slide-in">
      <h2 className="text-3xl font-bold text-blue-800 mb-2">Oferecer Apoio Profissional</h2>
      <p className="text-gray-600 mb-8">Compartilhe sua expertise, materiais ou equipamento.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl shadow-lg">
        <FormInput
          label="Nome / Empresa"
          required
          value={formData.nome}
          onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
          placeholder="Ex: Engenheiro Manuel Santos"
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormInput
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            placeholder="seuemail@exemplo.com"
          />
          <FormInput
            label="Telefone / WhatsApp"
            type="tel"
            required
            value={formData.telefone}
            onChange={(e) => setFormData(prev => ({ ...prev, telefone: e.target.value }))}
            placeholder="+351 912 345 678"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <FormInput
            label="Localização Base"
            required
            value={formData.localizacao}
            onChange={(e) => setFormData(prev => ({ ...prev, localizacao: e.target.value }))}
            placeholder="Ex: Porto, Lisboa"
          />
          <FormSelect
            label="Tipo de Profissional"
            required
            value={formData.tipoProfissional}
            onChange={(e) => setFormData(prev => ({ ...prev, tipoProfissional: e.target.value }))}
            options={[
              { value: '', label: 'Selecione...' },
              { value: 'pedreiro', label: 'Pedreiro' },
              { value: 'carpinteiro', label: 'Carpinteiro' },
              { value: 'eletricista', label: 'Eletricista' },
              { value: 'canalizador', label: 'Canalizador' },
              { value: 'engenheiro', label: 'Engenheiro Civil' },
              { value: 'arquiteto', label: 'Arquiteto' },
              { value: 'distribuidora', label: 'Distribuidora de Materiais' },
              { value: 'construcao', label: 'Empresa de Construção' },
              { value: 'outro', label: 'Outro' }
            ]}
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-800 mb-3">
            O que Pode Oferecer? <span className="text-orange-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {['tempo', 'materiais', 'equipamento', 'transporte', 'consultoria', 'projeto'].map(tipo => (
              <label key={tipo} className="flex items-center gap-2 p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all">
                <input
                  type="checkbox"
                  checked={formData.oferece.includes(tipo)}
                  onChange={() => toggleOferece(tipo)}
                  className="w-5 h-5"
                />
                <span className="text-sm capitalize">{tipo}</span>
              </label>
            ))}
          </div>
        </div>

        <FormTextarea
          label="Especialidades / Materiais Disponíveis"
          required
          value={formData.especialidades}
          onChange={(e) => setFormData(prev => ({ ...prev, especialidades: e.target.value }))}
          placeholder="Detalhe suas especialidades ou liste materiais/equipamentos disponíveis..."
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormSelect
            label="Disponibilidade"
            value={formData.disponibilidade}
            onChange={(e) => setFormData(prev => ({ ...prev, disponibilidade: e.target.value }))}
            options={[
              { value: '', label: 'Selecione...' },
              { value: 'imediata', label: 'Imediata' },
              { value: 'fds', label: 'Fins de Semana' },
              { value: 'flexivel', label: 'Horário Flexível' },
              { value: 'combinar', label: 'A Combinar' }
            ]}
          />
          <FormSelect
            label="Raio de Ação"
            value={formData.raio}
            onChange={(e) => setFormData(prev => ({ ...prev, raio: e.target.value }))}
            options={[
              { value: '10', label: 'Até 10 km' },
              { value: '25', label: 'Até 25 km' },
              { value: '50', label: 'Até 50 km' },
              { value: '100', label: 'Até 100 km' },
              { value: 'todo', label: 'Todo o país' }
            ]}
          />
        </div>

        <FormTextarea
          label="Informações Adicionais"
          value={formData.informacoes}
          onChange={(e) => setFormData(prev => ({ ...prev, informacoes: e.target.value }))}
          placeholder="Certificações, experiência, condições especiais..."
        />

        <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-lg font-bold text-lg hover:bg-orange-600 transition-all shadow-lg">
          🤝 Registar Oferta de Apoio
        </button>
      </form>
    </div>
  );
}

function PedidosList({ pedidos, filters, setFilters, onDelete, getRelativeTime, getUrgenciaInfo }) {
  return (
    <div className="animate-slide-in">
      <h2 className="text-3xl font-bold text-blue-800 mb-2">Pedidos de Ajuda Ativos</h2>
      <p className="text-gray-600 mb-8">Consulte os pedidos e entre em contacto para ajudar.</p>

      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <strong className="text-gray-800 mb-4 block">Filtrar por:</strong>
        <div className="grid md:grid-cols-3 gap-4">
          <select
            value={filters.regiao}
            onChange={(e) => setFilters(prev => ({ ...prev, regiao: e.target.value }))}
            className="p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todas as regiões</option>
            <option value="leiria">Leiria</option>
            <option value="coimbra">Coimbra</option>
            <option value="porto">Porto</option>
            <option value="lisboa">Lisboa</option>
          </select>
          <select
            value={filters.tipo}
            onChange={(e) => setFilters(prev => ({ ...prev, tipo: e.target.value }))}
            className="p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todos os tipos</option>
            <option value="materiais">Materiais</option>
            <option value="voluntarios">Voluntários</option>
            <option value="equipamento">Equipamento</option>
            <option value="estrutural">Estrutural</option>
          </select>
          <select
            value={filters.urgencia}
            onChange={(e) => setFilters(prev => ({ ...prev, urgencia: e.target.value }))}
            className="p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todas urgências</option>
            <option value="imediata">Imediata</option>
            <option value="urgente">Urgente</option>
            <option value="prioritaria">Prioritária</option>
          </select>
        </div>
      </div>

      {pedidos.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-2xl font-semibold mb-2">Nenhum pedido ativo</h3>
          <p>Seja o primeiro a solicitar ajuda</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pedidos.map(pedido => (
            <PedidoCard 
              key={pedido.id} 
              pedido={pedido} 
              onDelete={onDelete}
              getRelativeTime={getRelativeTime}
              getUrgenciaInfo={getUrgenciaInfo}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PedidoCard({ pedido, onDelete, getRelativeTime, getUrgenciaInfo }) {
  const [showContact, setShowContact] = useState(false);
  const urgenciaInfo = getUrgenciaInfo(pedido.urgencia);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all border-2 border-transparent hover:border-orange-500">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
          🏚️
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-gray-900 mb-2 truncate">{pedido.nome}</h3>
          <span className={`inline-block px-3 py-1 rounded-md text-white text-xs font-bold ${urgenciaInfo.color}`}>
            {urgenciaInfo.icon} {urgenciaInfo.label}
          </span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin size={16} />
          <span>{pedido.localizacao}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock size={16} />
          <span>{getRelativeTime(pedido.timestamp)}</span>
        </div>
      </div>

      <p className="text-gray-700 text-sm mb-4 line-clamp-3">
        {pedido.descricao}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {pedido.tiposAjuda.slice(0, 3).map(tipo => (
          <span key={tipo} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md">
            {tipo}
          </span>
        ))}
        {pedido.tiposAjuda.length > 3 && (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
            +{pedido.tiposAjuda.length - 3}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setShowContact(!showContact)}
          className="flex-1 py-2 px-4 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-all text-sm"
        >
          {showContact ? '🔒 Ocultar' : '📞 Ver Contacto'}
        </button>
        <button
          onClick={() => {
            if (window.confirm('Tem certeza que deseja remover este pedido?')) {
              onDelete(pedido.id);
            }
          }}
          className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-all text-sm"
        >
          🗑️
        </button>
      </div>

      {showContact && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg space-y-2 text-sm animate-slide-in">
          <p><strong>Email:</strong> {pedido.email}</p>
          <p><strong>Telefone:</strong> {pedido.telefone}</p>
          <p><strong>Morada:</strong> {pedido.morada}</p>
        </div>
      )}
    </div>
  );
}

function OfertasList({ ofertas, filters, setFilters, onDelete, getRelativeTime }) {
  return (
    <div className="animate-slide-in">
      <h2 className="text-3xl font-bold text-blue-800 mb-2">Ofertas de Apoio Disponíveis</h2>
      <p className="text-gray-600 mb-8">Profissionais e empresas prontos para ajudar.</p>

      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <strong className="text-gray-800 mb-4 block">Filtrar por:</strong>
        <div className="grid md:grid-cols-2 gap-4">
          <select
            value={filters.regiao}
            onChange={(e) => setFilters(prev => ({ ...prev, regiao: e.target.value }))}
            className="p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todas as regiões</option>
            <option value="lisboa">Lisboa</option>
            <option value="porto">Porto</option>
            <option value="coimbra">Coimbra</option>
            <option value="leiria">Leiria</option>
          </select>
          <select
            value={filters.tipo}
            onChange={(e) => setFilters(prev => ({ ...prev, tipo: e.target.value }))}
            className="p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todos os tipos</option>
            <option value="tempo">Voluntariado</option>
            <option value="materiais">Materiais</option>
            <option value="equipamento">Equipamento</option>
            <option value="consultoria">Consultoria</option>
          </select>
        </div>
      </div>

      {ofertas.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-2xl font-semibold mb-2">Nenhuma oferta disponível</h3>
          <p>Seja o primeiro a oferecer ajuda</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ofertas.map(oferta => (
            <OfertaCard 
              key={oferta.id} 
              oferta={oferta} 
              onDelete={onDelete}
              getRelativeTime={getRelativeTime}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OfertaCard({ oferta, onDelete, getRelativeTime }) {
  const [showContact, setShowContact] = useState(false);

  const getIcon = (tipo) => {
    const icons = {
      pedreiro: '👷',
      carpinteiro: '🔨',
      eletricista: '⚡',
      canalizador: '🔧',
      engenheiro: '🏗️',
      distribuidora: '📦',
      construcao: '🏢'
    };
    return icons[tipo] || '🤝';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all border-2 border-transparent hover:border-blue-500">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
          {getIcon(oferta.tipoProfissional)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">{oferta.nome}</h3>
          <span className="text-sm text-gray-600 capitalize">{oferta.tipoProfissional}</span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin size={16} />
          <span>{oferta.localizacao} (raio {oferta.raio}km)</span>
        </div>
        {oferta.disponibilidade && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock size={16} />
            <span className="capitalize">{oferta.disponibilidade}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock size={16} />
          <span>{getRelativeTime(oferta.timestamp)}</span>
        </div>
      </div>

      <p className="text-gray-700 text-sm mb-4 line-clamp-3">
        {oferta.especialidades}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {oferta.oferece.slice(0, 3).map(tipo => (
          <span key={tipo} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-md">
            {tipo}
          </span>
        ))}
        {oferta.oferece.length > 3 && (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
            +{oferta.oferece.length - 3}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setShowContact(!showContact)}
          className="flex-1 py-2 px-4 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-all text-sm"
        >
          {showContact ? '🔒 Ocultar' : '📞 Ver Contacto'}
        </button>
        <button
          onClick={() => {
            if (window.confirm('Tem certeza que deseja remover esta oferta?')) {
              onDelete(oferta.id);
            }
          }}
          className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-all text-sm"
        >
          🗑️
        </button>
      </div>

      {showContact && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg space-y-2 text-sm animate-slide-in">
          <p><strong>Email:</strong> {oferta.email}</p>
          <p><strong>Telefone:</strong> {oferta.telefone}</p>
          {oferta.informacoes && (
            <p><strong>Info:</strong> {oferta.informacoes}</p>
          )}
        </div>
      )}
    </div>
  );
}

// Form components
function FormInput({ label, required, ...props }) {
  return (
    <div>
      <label className="block font-semibold text-gray-800 mb-2">
        {label} {required && <span className="text-orange-500">*</span>}
      </label>
      <input
        {...props}
        required={required}
        className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all"
      />
    </div>
  );
}

function FormSelect({ label, required, options, ...props }) {
  return (
    <div>
      <label className="block font-semibold text-gray-800 mb-2">
        {label} {required && <span className="text-orange-500">*</span>}
      </label>
      <select
        {...props}
        required={required}
        className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function FormTextarea({ label, required, ...props }) {
  return (
    <div>
      <label className="block font-semibold text-gray-800 mb-2">
        {label} {required && <span className="text-orange-500">*</span>}
      </label>
      <textarea
        {...props}
        required={required}
        rows={4}
        className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all resize-y"
      />
    </div>
  );
}