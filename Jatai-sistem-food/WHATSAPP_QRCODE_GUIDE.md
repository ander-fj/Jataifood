# 📱 Guia Completo - Integração WhatsApp com IA

## 🎯 Visão Geral

Esta integração permite que o sistema JataíFood receba e processe pedidos de clientes enviados via WhatsApp, utilizando a inteligência artificial do Google Gemini para entender as mensagens e criar os pedidos automaticamente no painel.

### ✨ Características

- ✅ **Integração via Webhook** - Conecta-se a provedores de API do WhatsApp (como Twilio, Meta Cloud API, Evolution API).
- ✅ **IA Gemini integrada** - Processa pedidos automaticamente
- ✅ **Criação automática de pedidos** - As mensagens dos clientes são convertidas em pedidos no sistema.
- ✅ **Múltiplos usuários** - Cada estabelecimento tem sua própria conexão

## 🚀 Instalação Rápida

A instalação agora é mais simples e não requer um servidor Node.js separado.

1.  **Deploy na Vercel**: Certifique-se de que o projeto está hospedado na Vercel.
2.  **Configurar Variáveis de Ambiente**: No painel da Vercel, adicione as variáveis de ambiente do Firebase e do Gemini AI.
3.  **Configurar Provedor de WhatsApp**: Contrate um serviço de API para WhatsApp (como Twilio) e configure o webhook para apontar para a sua API na Vercel.
    - **URL do Webhook**: `https://<seu-dominio-vercel>.app/api/whatsapp/webhook/<SEU_USERNAME>`

## 📖 Como Usar

### Passo 1: Acessar o Painel

1.  Acesse: `https://jataifood.vercel.app/admin/<SEU_USERNAME>`
2.  Faça login.
3.  Clique em **"Atendimento WhatsApp"** no menu lateral.

### Passo 2: Configurar

1.  Preencha todos os campos do formulário:
    *   Nome do Restaurante
    *   Número do WhatsApp
    *   Horário de Funcionamento
    *   Endereço
    *   Mensagem de Boas-Vindas
    *   **Chave da API Gemini** (obrigatório)
2.  Clique em **"Salvar Configurações"**.

### Passo 3: Ativar Atendimento

1.  Ative o **toggle** no topo da página para começar a receber pedidos.
2.  Pronto! O sistema está configurado para receber mensagens via webhook.

## 🤖 Processamento de Pedidos

### Como a IA Funciona

Quando um cliente envia uma mensagem, o sistema:

1.  O provedor de API (ex: Twilio) recebe a mensagem e a envia para o **webhook** da Vercel.
2.  A API da Vercel envia a mensagem para o **Gemini AI** para processamento.
3.  A IA extrai os dados do pedido (itens, endereço, nome, etc.).
4.  A API cria o pedido no **Firebase** automaticamente.
5.  O sistema envia uma resposta de confirmação para o cliente através da API do provedor.

### Exemplo de Conversa

**Cliente:**
```
Olá! Quero fazer um pedido:

- 1 Pizza Grande de Calabresa
- 1 Pizza Média de Mussarela
- 2 Coca-Cola 2L

Entregar na Rua das Flores, 123, Centro
Nome: João Silva
Telefone: (64) 99999-9999
Pagamento: Dinheiro
```

**Sistema (automático):**
```
✅ Pedido confirmado!

Código de rastreamento: JKJXVT1C

Itens:
- 1x Pizza Grande de Calabresa
- 1x Pizza Média de Mussarela
- 2x Coca-Cola 2L

Endereço: Rua das Flores, 123, Centro
Pagamento: Dinheiro

Seu pedido foi recebido e está sendo preparado! 🍕

Você pode acompanhar o status em:
https://jataifood.vercel.app/rastreamento/JKJXVT1C

Obrigado por escolher o JataíFood! 😊
```

## 🔧 Arquitetura Técnica

A arquitetura foi simplificada para rodar inteiramente na Vercel, sem a necessidade de um servidor Node.js separado.

## 🛠️ Solução de Problemas

### Problema: IA não entende os pedidos

**Soluções:**
1.  Verifique se a chave da API do Gemini está correta no painel de configurações.
2.  Peça ao cliente para ser mais específico na mensagem.
3.  Certifique-se de que o cardápio no sistema está completo e com nomes claros.

### Problema: Pedidos não aparecem no painel

**Soluções:**
1.  Verifique se o atendimento está ativo (toggle ligado) no painel.
2.  Confirme se a conexão com o Firebase está funcionando.
3.  Verifique os logs da sua função na Vercel para ver se o webhook está recebendo dados.

## 🎉 Pronto!

Agora você tem um sistema de atendimento WhatsApp mais robusto e escalável, com a IA Gemini processando pedidos, criação automática de pedidos no painel e confirmação para os clientes.

## 📞 Suporte

Para dúvidas ou problemas:
1.  Verifique esta documentação.
2.  Consulte os logs da sua aplicação na Vercel.
3.  Teste a configuração do webhook no seu provedor de API do WhatsApp.
4.  Entre em contato com o suporte técnico se o problema persistir.

---

**Desenvolvido para JataíFood** 🍕
**Com ❤️ e tecnologia de ponta**
