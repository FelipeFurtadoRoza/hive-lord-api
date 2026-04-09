module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      comment: 'O Domínio não pode depender de ninguém (Application, Infrastructure ou Lambdas).',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain' },
      to: {
        path: [
          '^src/modules/[^/]+/application',
          '^src/modules/[^/]+/infrastructure',
          '^src/modules/[^/]+/dto',
          '^src/lambdas',
          '^src/api'
        ]
      }
    },
    {
      name: 'application-only-depends-on-domain-and-dto',
      comment: 'A camada de Aplicação deve orquestrar usando DTOs e entidades de Domínio, sem conhecer Infraestrutura ou Lambdas.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/application' },
      to: {
        path: [
          '^src/lambdas',
          '^src/api'
        ]
      }
    },
    {
      name: 'no-cross-module-infrastructure',
      comment: 'Um módulo não deve importar a infraestrutura de outro módulo diretamente.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)', pathNot: '\\.ts$' },
      to: {
        path: '^src/modules/(?!$1)[^/]+/infrastructure'
      }
    },
    {
      name: 'shared-is-independent',
      comment: 'A pasta Shared não deve depender de módulos específicos do negócio.',
      severity: 'error',
      from: { path: '^src/shared', pathNot: '^src/shared/infrastructure/configuration/database\\.ts' },
      to: { path: '^src/modules' }
    }
  ],
  options: {
    tsPreCompilationDeps: true,
    exclude: ["node_modules", "test", "coverage", "dist"]
  }
};