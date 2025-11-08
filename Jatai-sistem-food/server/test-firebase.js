require('dotenv').config();
const admin = require('firebase-admin');

async function testFirebaseConnection() {
  console.log('🧪 Iniciando teste de conexão com o Firebase Admin SDK...');

  const {
    FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY,
    FIREBASE_DATABASE_URL
  } = process.env;

  // 1. Verificar se as variáveis de ambiente existem
  console.log(`- ID do Projeto (FIREBASE_PROJECT_ID): ${FIREBASE_PROJECT_ID ? '✅ Encontrado' : '❌ NÃO ENCONTRADO'}`);
  console.log(`- Email do Cliente (FIREBASE_CLIENT_EMAIL): ${FIREBASE_CLIENT_EMAIL ? '✅ Encontrado' : '❌ NÃO ENCONTRADO'}`);
  console.log(`- Chave Privada (FIREBASE_PRIVATE_KEY): ${FIREBASE_PRIVATE_KEY ? '✅ Encontrada' : '❌ NÃO ENCONTRADA'}`);
  console.log(`- URL do Database (FIREBASE_DATABASE_URL): ${FIREBASE_DATABASE_URL ? '✅ Encontrada' : '❌ NÃO ENCONTRADA'}`);

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY || !FIREBASE_DATABASE_URL) {
    console.error('\n❌ ERRO: Uma ou mais variáveis de ambiente do Firebase estão faltando no seu arquivo .env.');
    console.log('Por favor, verifique o arquivo `README_WHATSAPP.md` para as instruções de configuração.');
    return;
  }

  try {
    // 2. Tentar inicializar o SDK
    console.log('\n🔄 Tentando inicializar o Firebase Admin...');
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: 
      databaseURL: FIREBASE_DATABASE_URL
    });
    console.log('✅ Firebase Admin SDK inicializado com sucesso!');

    // 3. Tentar acessar o banco de dados
    const db = admin.database();
    await db.ref('test_connection').once('value');
    console.log('✅ Conexão com o Realtime Database bem-sucedida!');
    console.log('\n🎉 Suas chaves do Firebase estão corretas e a conexão funciona!');

  } catch (error) {
    console.error('\n❌ FALHA NO TESTE: Ocorreu um erro ao tentar conectar com o Firebase.');
    console.error('   Detalhes do Erro:', error.message);
    console.log('\n🔍 Dicas:');
    console.log('   - Verifique se os valores das variáveis no arquivo .env estão corretos (sem espaços extras).');
    console.log('   - Certifique-se de que a Chave Privada (PRIVATE_KEY) foi copiada corretamente, incluindo o `-----BEGIN PRIVATE KEY-----` e `-----END PRIVATE KEY-----`.');
    console.log('   - Confirme se a conta de serviço (`client_email`) tem as permissões necessárias no seu projeto Firebase.');
  } finally {
    // Encerra o processo para não ficar pendurado
    process.exit();
  }
}

testFirebaseConnection();