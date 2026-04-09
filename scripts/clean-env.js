const { execSync } = require('child_process');

try {
    console.log('[Cleanup] Shutting down previous Docker Observability containers...');
    execSync('docker compose -f docker-compose-observability.yml down', { stdio: 'inherit' });
    console.log('[Cleanup] Docker environment is clean.');
} catch (e) {
    console.log('[Cleanup] Docker cleanup bypassed (Engine might be offline or empty).');
}