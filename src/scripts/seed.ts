import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { TlsOptions } from 'tls';
import { DataSource } from 'typeorm';

// Importar todas las entidades necesarias
import { ExpenseConcept } from '../catalogs/concepts/entities/expense-concept.entity';
import { IncomeConcept } from '../catalogs/concepts/entities/income-concept.entity';
import { PaymentMethod } from '../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../catalogs/payments/entities/payment-type.entity';
import { Privilege } from '../core/auth/entities/privilege.entity';
import { Role } from '../core/auth/entities/role.entity';
import { User } from '../core/user/entities/user.entity';
import { DailySummary } from '../reports/entities/daily-summary.entity';
import { Expense } from '../transactions/expense/entities/expense.entity';
import { Income } from '../transactions/income/entities/income.entity';
import { Person } from '../transactions/person/entities/person.entity';
dotenv.config();

async function runSeed() {
  // Configurar la conexión a la base de datos
  const url = (process.env.DB_URL_POOLER ?? '').trim();
  const ssl: TlsOptions = { rejectUnauthorized: false };

  // Configurar Supabase
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'Las variables de entorno SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY son requeridas'
    );
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const dataSource = new DataSource({
    type: 'postgres',
    url,
    entities: [
      Role,
      Privilege,
      User,
      IncomeConcept,
      ExpenseConcept,
      PaymentMethod,
      PaymentType,
      DailySummary,
      Expense,
      Income,
      Person,
    ],
    synchronize: true,
    ssl,
    extra: {
      ssl,
      connectionTimeoutMillis: 20000,
      query_timeout: 20000,
      statement_timeout: 0,
      idle_in_transaction_session_timeout: 0,
    },
  });

  try {
    // Inicializar la conexión
    await dataSource.initialize();
    console.log('Conexión a la base de datos establecida');

    // Obtener los repositorios
    const roleRepository = dataSource.getRepository(Role);
    const privilegeRepository = dataSource.getRepository(Privilege);
    const userRepository = dataSource.getRepository(User);
    const incomeConceptRepository = dataSource.getRepository(IncomeConcept);
    const expenseConceptRepository = dataSource.getRepository(ExpenseConcept);
    const paymentMethodRepository = dataSource.getRepository(PaymentMethod);
    const paymentTypeRepository = dataSource.getRepository(PaymentType);

    console.log('Iniciando proceso de seed...');

    // 1. Insertar roles
    console.log('Insertando roles...');
    const roles = [{ name: 'admin' }, { name: 'manager' }, { name: 'employee' }];

    const savedRoles: Role[] = [];
    for (const roleData of roles) {
      // Verificar si el rol ya existe
      let existingRole = await roleRepository.findOne({
        where: { name: roleData.name },
      });
      if (!existingRole) {
        const role = roleRepository.create(roleData);
        existingRole = await roleRepository.save(role);
        console.log(`Rol creado: ${existingRole.name}`);
      } else {
        console.log(`Rol ya existe: ${existingRole.name}`);
      }
      savedRoles.push(existingRole);
    }

    // 2. Insertar privilegios
    console.log('Insertando privilegios...');
    const privileges = [
      { name: 'MANAGE_USERS' },
      { name: 'CREATE_TRANSACTIONS' },
      { name: 'EDIT_TRANSACTIONS' },
      { name: 'DELETE_TRANSACTIONS' },
      { name: 'VIEW_OWN_TRANSACTIONS' },
      { name: 'VIEW_ALL_TRANSACTIONS' },
      { name: 'VIEW_REPORTS' },
      { name: 'EXPORT_REPORTS' },
    ];

    const savedPrivileges: Privilege[] = [];
    for (const privilegeData of privileges) {
      // Verificar si el privilegio ya existe
      let existingPrivilege = await privilegeRepository.findOne({
        where: { name: privilegeData.name },
      });
      if (!existingPrivilege) {
        const privilege = privilegeRepository.create(privilegeData);
        existingPrivilege = await privilegeRepository.save(privilege);
        console.log(`Privilegio creado: ${existingPrivilege.name}`);
      } else {
        console.log(`Privilegio ya existe: ${existingPrivilege.name}`);
      }
      savedPrivileges.push(existingPrivilege);
    }

    // 3. Asignar privilegios a roles
    console.log('Asignando privilegios a roles...');

    // Admin (todos los privilegios)
    const adminRole = savedRoles.find((r) => r.name === 'admin');
    if (adminRole) {
      adminRole.privileges = savedPrivileges;
      await roleRepository.save(adminRole);
      console.log('Privilegios asignados al rol admin');
    }

    // Manager (todos excepto MANAGE_USERS)
    const managerRole = savedRoles.find((r) => r.name === 'manager');
    if (managerRole) {
      managerRole.privileges = savedPrivileges.filter((p) => p.name !== 'MANAGE_USERS');
      await roleRepository.save(managerRole);
      console.log('Privilegios asignados al rol manager');
    }

    // Employee (solo CREATE_TRANSACTIONS y VIEW_OWN_TRANSACTIONS)
    const employeeRole = savedRoles.find((r) => r.name === 'employee');
    if (employeeRole) {
      employeeRole.privileges = savedPrivileges.filter(
        (p) => p.name === 'CREATE_TRANSACTIONS' || p.name === 'VIEW_OWN_TRANSACTIONS'
      );
      await roleRepository.save(employeeRole);
      console.log('Privilegios asignados al rol employee');
    }

    // 4. Insertar usuarios
    console.log('Insertando usuarios...');
    const users = [
      {
        name: 'Martin',
        lastName: 'Gomez',
        username: 'admin@example.com',
        role: adminRole,
      },
      {
        name: 'Martin2',
        lastName: 'Gomez',
        username: 'agazazaca@gmail.com',
        role: adminRole,
      },
      {
        name: 'Juan',
        lastName: 'Pérez',
        username: 'juan.perez@example.com',
        role: adminRole,
      },
      {
        name: 'Carlos',
        lastName: 'Ramírez',
        username: 'carlos.ramirez@example.com',
        role: managerRole,
      },
      {
        name: 'Ana',
        lastName: 'López',
        username: 'ana.lopez@example.com',
        role: employeeRole,
      },
    ];

    for (const userData of users) {
      // Verificar si el usuario ya existe
      const existingUser = await userRepository.findOne({
        where: { username: userData.username },
      });
      if (!existingUser) {
        try {
          // Crear usuario en Supabase Auth
          console.log(`Creando usuario en Supabase Auth: ${userData.username}...`);
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: userData.username,
            password: 'martin', // Contraseña temporal como especificaste
            email_confirm: true, // Confirmar email automáticamente
            user_metadata: {
              name: userData.name,
              lastName: userData.lastName,
            },
          });

          if (authError) {
            console.error(`Error creando usuario en Supabase Auth: ${authError.message}`);
            continue; // Saltar a siguiente usuario
          }

          if (!authData.user) {
            console.error(
              `No se pudo obtener el usuario de Supabase Auth para ${userData.username}`
            );
            continue;
          }

          // Crear usuario en la base de datos con el UUID real de Supabase
          const user = userRepository.create({
            ...userData,
            authUserId: authData.user.id, // UUID real de Supabase
          });
          const savedUser = await userRepository.save(user);
          console.log(
            `Usuario creado exitosamente: ${savedUser.username} (Supabase Auth ID: ${savedUser.authUserId})`
          );
        } catch (error) {
          console.error(`Error creando usuario ${userData.username}:`, error);
        }
      } else {
        console.log(`Usuario ya existe: ${existingUser.username}`);
      }
    }

    // 5. Insertar conceptos de ingresos
    console.log('Insertando conceptos de ingresos...');
    const incomeConcepts = [
      { description: 'Ventas de productos' },
      { description: 'Comisiones' },
      { description: 'Alquiler de equipos' },
    ];

    for (const conceptData of incomeConcepts) {
      const existingConcept = await incomeConceptRepository.findOne({
        where: { description: conceptData.description },
      });
      if (!existingConcept) {
        const concept = incomeConceptRepository.create(conceptData);
        const savedConcept = await incomeConceptRepository.save(concept);
        console.log(`Concepto de ingreso creado: ${savedConcept.description}`);
      } else {
        console.log(`Concepto de ingreso ya existe: ${existingConcept.description}`);
      }
    }

    // 6. Insertar conceptos de gastos
    console.log('Insertando conceptos de gastos...');
    const expenseConcepts = [
      { description: 'Insumos' },
      { description: 'Salida de Gerencia' },
      { description: 'Gastos operativos cotidianos' },
    ];

    for (const conceptData of expenseConcepts) {
      const existingConcept = await expenseConceptRepository.findOne({
        where: { description: conceptData.description },
      });
      if (!existingConcept) {
        const concept = expenseConceptRepository.create(conceptData);
        const savedConcept = await expenseConceptRepository.save(concept);
        console.log(`Concepto de gasto creado: ${savedConcept.description}`);
      } else {
        console.log(`Concepto de gasto ya existe: ${existingConcept.description}`);
      }
    }

    // 7. Insertar métodos de pago
    console.log('Insertando métodos de pago...');
    const paymentMethods = [
      { description: 'Efectivo' },
      { description: 'Transferencia bancaria' },
      { description: 'Tarjeta débito' },
      { description: 'Tarjeta crédito' },
      { description: 'Nequi' },
      { description: 'Daviplata' },
    ];

    for (const methodData of paymentMethods) {
      const existingMethod = await paymentMethodRepository.findOne({
        where: { description: methodData.description },
      });
      if (!existingMethod) {
        const method = paymentMethodRepository.create(methodData);
        const savedMethod = await paymentMethodRepository.save(method);
        console.log(`Método de pago creado: ${savedMethod.description}`);
      } else {
        console.log(`Método de pago ya existe: ${existingMethod.description}`);
      }
    }

    // 8. Insertar tipos de pago
    console.log('Insertando tipos de pago...');
    const paymentTypes = [{ description: 'Contado' }, { description: 'Crédito' }];

    for (const typeData of paymentTypes) {
      const existingType = await paymentTypeRepository.findOne({
        where: { description: typeData.description },
      });
      if (!existingType) {
        const type = paymentTypeRepository.create(typeData);
        const savedType = await paymentTypeRepository.save(type);
        console.log(`Tipo de pago creado: ${savedType.description}`);
      } else {
        console.log(`Tipo de pago ya existe: ${existingType.description}`);
      }
    }

    console.log('✅ Seed completado exitosamente!');
  } catch (error) {
    console.error('❌ Error durante el proceso de seed:', error);
  } finally {
    // Cerrar la conexión
    await dataSource.destroy();
    console.log('Conexión a la base de datos cerrada');
  }
}

// Ejecutar el seed
runSeed()
  .then(() => {
    console.log('Proceso de seed finalizado');
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error('Error fatal:', error);
    process.exit(1);
  });
