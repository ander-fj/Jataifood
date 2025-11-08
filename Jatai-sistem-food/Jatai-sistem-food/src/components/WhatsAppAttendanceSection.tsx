import React, { useState, useEffect } from 'react';
import { MessageCircle, Save, RefreshCw, AlertCircle, Phone, Power, QrCode, Wifi, WifiOff, Link, Building, Clock, MessageSquare, MapPin, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { ref, set, get } from 'firebase/database';
import { database } from '../config/firebase';

interface WhatsAppConfig {
  // Mantém a mesma interface, mas a lógica de controle muda
  isActive: boolean;
  restaurantName?: string;
  phoneNumber?: string; // Telefone de contato
  menuUrl?: string;
  hours?: string;
  address?: string;
  welcomeMessage?: string;
  geminiApiKey?: string;
}

interface ConnectionStatus {
  // Status simplificados para a nova arquitetura
  status: 'disconnected' | 'connected' | 'loading' | 'error';
  isConnected: boolean;
}

// A URL do servidor não é mais necessária, pois usamos as APIs da Vercel
// const WHATSAPP_SERVER_URL = import.meta.env.VITE_WHATSAPP_SERVER_URL || 'https://jatai-food-backend.onrender.com';

const WhatsAppAttendanceSection: React.FC = () => {
  const username = localStorage.getItem('username') || 'A';
  const [config, setConfig] = useState<WhatsAppConfig>({
    isActive: false,
    // Valores iniciais vazios
    restaurantName: '',
    phoneNumber: '',
    menuUrl: '',
    hours: '',
    address: '',
    welcomeMessage: '',
    geminiApiKey: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  // O QR Code e o status são agora mais simples
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    status: 'disconnected',
    isConnected: false,
  });

  useEffect(() => {
    // Carrega a configuração inicial ao montar o componente.
    loadConfig();
  }, [username]); // Executa apenas uma vez quando o username muda.

  // A lógica de polling complexa foi removida, pois não é mais necessária.
  const loadConfig = async () => {
    if (!username) return;
    
    setIsLoading(true);
    try {
      const configRef = ref(database, `tenants/${username}/whatsappConfig`);
      const snapshot = await get(configRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        setConfig({
          ...data,
          menuUrl: `https://jataifood.vercel.app/pedido/${username}` // Força a URL correta
        });
      }
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
      toast.error('Erro ao carregar configurações do WhatsApp');
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfig = async () => {
    console.log('🔥 SAVE CONFIG CHAMADO!');
    console.log('Username:', username);
    console.log('Config atual:', config);
    
    if (!username) {
      console.log('❌ Username não encontrado!');
      return;
    }
    
    // Validações
    if (!config.phoneNumber || !config.geminiApiKey) { // Validação mantida
      console.log('❌ Número do WhatsApp não preenchido');
      toast.error('Por favor, preencha o número do WhatsApp e a Chave da API Gemini.');
      return;
    }
    
    console.log('✅ Validações passaram! Iniciando salvamento...');
    setIsSaving(true);
    try {      
      const dataToSave = {
        isActive: config.isActive,
        restaurantName: config.restaurantName || '',
        phoneNumber: config.phoneNumber || '', // Número de telefone
        menuUrl: `https://jataifood.vercel.app/pedido/${username}`, // REGRA APLICADA: URL sempre parametrizada ao salvar
        hours: config.hours || '',
        address: config.address || '',
        welcomeMessage: config.welcomeMessage || '',
        geminiApiKey: config.geminiApiKey || '',
        updatedAt: new Date().toISOString()
      };
      
      // Salvar no Firebase
      const whatsappConfigRef = ref(database, `tenants/${username}/whatsappConfig`);
      await set(whatsappConfigRef, dataToSave);

      console.log('💾 Dados a salvar:', dataToSave);
      
      console.log('✅ Salvo com sucesso no Firebase!');
      toast.success('Configurações salvas com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao salvar configuração:', error);
      toast.error('Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
      console.log('🏁 SaveConfig finalizado');
    }
  };

  const handleToggleActive = async (isActive: boolean) => {
    // Atualiza o estado local imediatamente para feedback visual
    const newConfig = { ...config, isActive };
    setConfig(newConfig);

    // Salva apenas a alteração do 'isActive' no Firebase
    try {
      const activeRef = ref(database, `tenants/${username}/whatsappConfig/isActive`);
      await set(activeRef, isActive);
      toast.success(`Atendimento ${isActive ? 'ativado' : 'desativado'}!`);
      console.log(`✅ Status do atendimento alterado para: ${isActive}`);
    } catch (error) {
      console.error('❌ Erro ao atualizar status de atendimento:', error);
      toast.error('Erro ao alterar status do atendimento.');
      // Reverte a alteração visual em caso de erro
      setConfig({ ...config, isActive: !isActive });
    }
  };

  // Funções de conexão, desconexão e busca de QR code foram removidas
  // A lógica agora é centralizada no Firebase e nas APIs da Vercel
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    
    if (numbers.length <= 2) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const getStatusColor = () => {
    switch (connectionStatus.status) {
      case 'connected': return 'green'; // Verde para conectado
      case 'loading': return 'yellow'; // Amarelo para carregando
      case 'error': return 'red';
      default: return 'gray';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus.status) { // Textos simplificados
      case 'connected': return 'Conectado';
      case 'error': return 'Erro';
      default: return 'Desconectado';
    }
  };

  const getStatusIcon = () => {
    if (connectionStatus.isConnected) {
      return <Wifi className="h-8 w-8 text-green-600" />;
    } else {
      return <WifiOff className="h-8 w-8 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-green-100 rounded-full">
            <MessageCircle className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Atendimento WhatsApp</h2>
            <p className="text-gray-600">Configure a integração com WhatsApp Web e IA Gemini para receber pedidos automaticamente</p>
          </div>
        </div>
      </div>

      {/* Connection Status Card */}
      <div className={`rounded-lg shadow-md p-6 border-2 ${
        connectionStatus.isConnected 
          ? 'bg-green-50 border-green-200' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {getStatusIcon()}
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Status: {getStatusText()}
              </h3>
              <p className="text-sm text-gray-600">
                {connectionStatus.isConnected 
                  ? 'O WhatsApp está conectado e funcionando' 
                  : 'Conecte seu WhatsApp para começar a receber pedidos'}
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.isActive}
              onChange={(e) => handleToggleActive(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600"></div>
          </label>
        </div>

        {/* A seção de QR Code e botões de conexão foi removida.
            A nova abordagem não requer mais um QR Code, pois usa APIs de provedores
            como Twilio ou Evolution API, configuradas via webhook.
        */}
      </div>

      {/* Configuration Form */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Configurações</h3>
        
        {/* Nome do Restaurante */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Building className="h-4 w-4" />
            Nome do Restaurante
          </label>
          <input
            type="text"
            value={config.restaurantName || ''}
            onChange={(e) => setConfig({ ...config, restaurantName: e.target.value })}
            placeholder="Ex: Pizzaria do Zé"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {/* Phone Number */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Phone className="h-4 w-4" />
            Número do WhatsApp
          </label>
          <input
            type="text"
            value={config.phoneNumber || ''}
            onChange={(e) => setConfig({ ...config, phoneNumber: formatPhoneNumber(e.target.value) })}
            placeholder="(64) 99999-9999"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Digite o número do WhatsApp que receberá os pedidos
          </p>
        </div>

        {/* Horário de Funcionamento */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Clock className="h-4 w-4" />
            Horário de Funcionamento
          </label>
          <input
            type="text"
            value={config.hours || ''}
            onChange={(e) => setConfig({ ...config, hours: e.target.value })}
            placeholder="Seg a Sex: 18h às 23h, Sáb e Dom: 18h às 00h"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {/* Endereço */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <MapPin className="h-4 w-4" />
            Endereço
          </label>
          <input
            type="text"
            value={config.address || ''}
            onChange={(e) => setConfig({ ...config, address: e.target.value })}
            placeholder="Rua das Pizzas, 123, Bairro Saboroso"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {/* Menu URL */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Link className="h-4 w-4" />
            Link do Cardápio/Página de Pedidos
          </label>
          <input
            type="url"
            value={config.menuUrl || ''}
            readOnly // O campo agora é apenas para visualização, garantindo que a URL correta seja sempre usada
            placeholder="https://seu-site.com/pedido"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Este é o link que o agente enviará quando o cliente pedir o cardápio.
          </p>
        </div>

        {/* Mensagem de Boas-Vindas */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <MessageSquare className="h-4 w-4" />
            Mensagem de Boas-Vindas
          </label>
          <textarea
            value={config.welcomeMessage || ''}
            onChange={(e) => setConfig({ ...config, welcomeMessage: e.target.value })}
            placeholder="Olá! Bem-vindo à {restaurantName}. Como posso ajudar?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            rows={3}
          />
          <p className="text-xs text-gray-500 mt-1">Use {'{restaurantName}'} para inserir o nome do restaurante automaticamente.</p>
        </div>

        {/* Chave da API Gemini */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <KeyRound className="h-4 w-4" />
            Chave da API Gemini
          </label>
          <input
            type="password"
            value={config.geminiApiKey || ''}
            onChange={(e) => setConfig({ ...config, geminiApiKey: e.target.value })}
            placeholder="Cole sua chave da API aqui (começa com AIza...)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Necessária para a IA entender os pedidos. Obtenha a sua em{' '}
            <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
              Google AI Studio
            </a>.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={saveConfig}
            disabled={isSaving}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-5 w-5" />
            {isSaving ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Como funciona?</h3>
        <ol className="space-y-2 text-sm text-blue-800">
          <li className="flex gap-2">
            <span className="font-bold">1.</span> 
            <span>Preencha todas as configurações acima, incluindo a Chave da API Gemini.</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">2.</span>
            <span>Clique em "Salvar Configurações".</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">3.</span>
            <span>Ative o atendimento no topo da página para começar a receber pedidos.</span>
          </li>
        </ol>
      </div>
    
      {/* Server Status Warning */}
      {connectionStatus.status === 'error' && (
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-900 mb-1">Erro de Conexão</h4>
              <p className="text-sm text-yellow-800">
                Não foi possível conectar ao serviço de WhatsApp. Verifique suas configurações de webhook e se o serviço externo (como Twilio ou Evolution API) está funcionando.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsAppAttendanceSection;