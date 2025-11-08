require('dotenv').config();
const admin = require('firebase-admin');

async function getTenantAddress(tenantId) {
  console.log(`🔎 Buscando endereço para o tenant: ${tenantId}`);

  // 1. Inicializar o Firebase Admin (se ainda não foi inicializado)
  if (!admin.apps.length) {
    const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, FIREBASE_DATABASE_URL } = process.env;

    if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
      console.error('❌ ERRO: Variáveis de ambiente do Firebase não encontradas. Verifique seu arquivo .env');
      process.exit(1); // Encerra com erro
    }

    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: FIREBASE_PROJECT_ID,
          clientEmail: FIREBASE_CLIENT_EMAIL,
          privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
        databaseURL: FIREBASE_DATABASE_URL || 'https://dhl-teste-327e8-default-rtdb.firebaseio.com'
      });
      console.log('✅ Firebase Admin SDK inicializado com sucesso.');
    } catch (error) {
      console.error('❌ ERRO CRÍTICO ao inicializar o Firebase:', error.message);
      process.exit(1); // Encerra com erro
    }
  }

  // 2. Buscar o endereço no banco de dados
  const db = admin.database();
  const addressRef = db.ref(`tenants/${tenantId}/whatsappConfig/address`);

  const snapshot = await addressRef.once('value');

  console.log('\n-----------------------------------------');
  if (snapshot.exists()) {
    console.log(`📍 O endereço do tenant '${tenantId}' é:`);
    console.log(`\n   ${snapshot.val()}\n`);
  } else {
    console.log(`🤷‍♂️ Não foi encontrado um endereço para o tenant '${tenantId}'.`);
    console.log(`   Verifique o caminho no Firebase: tenants/${tenantId}/whatsappConfig/address`);
  }
  console.log('-----------------------------------------\n');

  process.exit(0); // Encerra o script com sucesso
}

// Execute a função para o tenant 'A'
getTenantAddress('A');