require('dotenv').config({ path: __dirname + '/.env' }); // Carrega o .env da pasta 'server'
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function findWorkingModel() {
  console.log('================================================');
  console.log('🧪 INICIANDO TESTE DE MODELOS GEMINI...');
  console.log('================================================\n');

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('❌ ERRO: A variável GEMINI_API_KEY não foi encontrada no arquivo .env.');
    return;
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const modelsToTest = [
    "gemini-pro",
    "gemini-1.0-pro",
    "gemini-1.5-flash-latest",
    "gemini-1.5-pro-latest",
    "gemini-2.5-flash" // Corrigido: Adicionando o modelo que você sugeriu
  ];

  for (const modelName of modelsToTest) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      await model.generateContent("Olá");
      console.log(`✅ SUCESSO! O modelo "${modelName}" funciona com a sua chave.`);
      console.log(`\n👉 Use este modelo no seu arquivo whatsapp-server.js\n`);
    } catch (error) {
      console.log(`❌ FALHA: O modelo "${modelName}" não funcionou. (Erro: ${error.status || 'Desconhecido'})`);
    }
  }

  console.log('================================================');
  console.log('✅ TESTE FINALIZADO.');
  console.log('================================================');
  process.exit();
}

findWorkingModel();