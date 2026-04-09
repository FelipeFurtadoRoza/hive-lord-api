#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const moduleName = process.argv[2];

if (!moduleName) {
  console.error('Error: Module name is required');
  console.log('Usage: node create-module.js <ModuleName>');
  process.exit(1);
}

const modulePath = path.join(__dirname, '../src/modules', moduleName.toLowerCase());

const directories = [
  'application',
  'dto',
  'infrastructure/mysql',
  'infrastructure/mysql/entities',
  'infrastructure/mysql/mappers'
];

directories.forEach(dir => {
  const dirPath = path.join(modulePath, dir);
  fs.mkdirSync(dirPath, { recursive: true });
});

const pascalCaseName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
const lowerCaseName = moduleName.toLowerCase();

const files = [
  {
    path: `infrastructure/mysql/entities/${pascalCaseName}.ts`,
    content: `import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('${lowerCaseName}s')
export class ${pascalCaseName}Entity {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
`
  },
  {
    path: `dto/Create${pascalCaseName}RequestDTO.ts`,
    content: `import { IsString, IsNotEmpty } from 'class-validator';

export class Create${pascalCaseName}RequestDTO {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
`
  },
  {
    path: `dto/${pascalCaseName}ResponseDTO.ts`,
    content: `export interface ${pascalCaseName}ResponseDTO {
  id: number;
  createdAt: string;
  updatedAt: string;
}
`
  },
  {
    path: `infrastructure/mysql/mappers/${pascalCaseName}Mapper.ts`,
    content: `import { IMapper } from '../../../../../shared/core/IMapper';
import { ${pascalCaseName}Entity } from '../entities/${pascalCaseName}';
import { ${pascalCaseName}ResponseDTO } from '../../../dto/${pascalCaseName}ResponseDTO';

export class ${pascalCaseName}Mapper implements IMapper<${pascalCaseName}Entity, ${pascalCaseName}ResponseDTO> {
  toDTO(entity: ${pascalCaseName}Entity): ${pascalCaseName}ResponseDTO {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
`
  },
  {
    path: `infrastructure/mysql/${pascalCaseName}Repository.ts`,
    content: `import { BaseRepository } from '../../../../shared/core/BaseRepository';
import { ${pascalCaseName}Entity } from './entities/${pascalCaseName}';
import { ${pascalCaseName}ResponseDTO } from '../../dto/${pascalCaseName}ResponseDTO';
import { ${pascalCaseName}Mapper } from './mappers/${pascalCaseName}Mapper';
import { DataSource } from 'typeorm';

export class ${pascalCaseName}Repository extends BaseRepository<${pascalCaseName}Entity, ${pascalCaseName}ResponseDTO> {
  constructor(dataSource: DataSource) {
    super(dataSource, ${pascalCaseName}Entity, new ${pascalCaseName}Mapper());
  }
}
`
  },
  {
    path: `application/${pascalCaseName}Service.ts`,
    content: `import { BaseService } from '../../../../shared/core/BaseService';
import { ${pascalCaseName}ResponseDTO } from '../dto/${pascalCaseName}ResponseDTO';
import { ${pascalCaseName}Entity } from '../infrastructure/mysql/entities/${pascalCaseName}';
import { ${pascalCaseName}Repository } from '../infrastructure/mysql/${pascalCaseName}Repository';

export class ${pascalCaseName}Service extends BaseService<${pascalCaseName}Entity, ${pascalCaseName}ResponseDTO> {
  constructor(repository: ${pascalCaseName}Repository) {
    super(repository);
  }
}
`
  }
];

files.forEach(file => {
  const filePath = path.join(modulePath, file.path);
  fs.writeFileSync(filePath, file.content);
});

console.log(`✅ Module "${pascalCaseName}" created successfully at ${modulePath}`);
console.log('\n📁 Created structure:');
directories.forEach(dir => {
  console.log(`  src/modules/${lowerCaseName}/${dir}/`);
});

console.log('\n📄 Created files:');
files.forEach(file => {
  console.log(`  src/modules/${lowerCaseName}/${file.path}`);
});