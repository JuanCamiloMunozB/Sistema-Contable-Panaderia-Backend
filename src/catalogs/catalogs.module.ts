import { Module } from '@nestjs/common';
import { ConceptsModule } from './concepts/concepts.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [PaymentsModule, ConceptsModule],
  exports: [PaymentsModule, ConceptsModule],
})
export class CatalogsModule {}
