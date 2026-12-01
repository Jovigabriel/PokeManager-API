// Validate the effective environment before running test migrations.
function fail() {
  console.error('Operação bloqueada: use NODE_ENV=test e o banco pokemanager_test local.');
  process.exit(1);
}

if (process.env.NODE_ENV !== 'test' || !process.env.DATABASE_URL) {
  fail();
}

try {
  const url = new URL(process.env.DATABASE_URL);
  if (
    !['postgresql:', 'postgres:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1'].includes(url.hostname) ||
    decodeURIComponent(url.pathname) !== '/pokemanager_test'
  ) {
    fail();
  }
} catch {
  fail();
}

console.log('Banco de testes local confirmado.');
