const app = require('./app');

const PORT = Number(process.env.PORT || 3000);

const server = app.listen(PORT, () => {
  console.log('=================================================');
  console.log('  SchemeSeeker - Government Scheme Finder');
  console.log(`  Server running on http://localhost:${PORT}`);
  console.log('=================================================');
  console.log(`  Home:    http://localhost:${PORT}/`);
  console.log(`  Check:   http://localhost:${PORT}/form`);
  console.log(`  Admin:   http://localhost:${PORT}/admin`);
  console.log('=================================================');
});

function shutdown(signal) {
  console.log(`\n${signal} received; shutting down.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Managed MySQL/TiDB endpoints occasionally reset idle sockets. Log late
// rejections instead of letting a background timer take the process down.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason && reason.message ? reason.message : reason);
});

module.exports = server;
