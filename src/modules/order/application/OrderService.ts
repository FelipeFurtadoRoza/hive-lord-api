import { BaseService } from "../../../shared/core/BaseService";
import { OrderResponseDTO } from "../dto/OrderResponseDTO";
import { OrderEntity } from "../infrastructure/mysql/entities/Order";
import { OrderRepository } from "../infrastructure/mysql/OrderRepository";
import { SQSMessageSender } from "../../../shared/infrastructure/queue/SQSMessageSender";
import { DeepPartial } from "typeorm";
import { Logger } from "../../../shared/core/Logger";
import { AppDataSource } from "../../../shared/infrastructure/configuration/database";
import { Company } from "../../company/infrastructure/mysql/entities/Company";
import { Product } from "../../catalog/infrastructure/mysql/entities/Product";

export class OrderService extends BaseService<OrderEntity, OrderResponseDTO> {
  private sqsSender: SQSMessageSender;

  constructor(orderRepo: OrderRepository) {
    super(orderRepo);
    this.sqsSender = new SQSMessageSender();
  }

  override async create(tenantId: number, data: DeepPartial<OrderEntity> & { customerEmail?: string; customerName?: string }): Promise<OrderResponseDTO> {
    const order = await super.create(tenantId, data);

    try {
      const companyRepo = AppDataSource.getRepository(Company);
      const productRepo = AppDataSource.getRepository(Product);

      const company = await companyRepo.findOneBy({ tenantId });
      const adminEmail = company?.email || process.env.SMTP_FROM || '';

      if (adminEmail) {
        let itemsHtml = '';
        if (data.items && data.items.length > 0) {
          itemsHtml = '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #ddd;">' +
            '<tr style="background-color: #f2f2f2;"><th>Produto</th><th>Quant.</th><th>Preço</th></tr>';

          for (const item of data.items) {
            const product = await productRepo.findOneBy({ id: item.productId });
            const productName = product?.name || 'Produto Não Encontrado';
            const price = Number((item as any).unitPrice || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            itemsHtml += `<tr><td>${productName}</td><td style="text-align:center">${item.quantity}</td><td style="text-align:right">${price}</td></tr>`;
          }
          itemsHtml += '</table>';
        }

        const totalFormatted = Number(order.totalAmount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

        const emailBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c3e50;">Novo Pedido Recebido! 🎉</h2>
            <p>Olá, o seu painel Hive Lord registrou um novo pedido <strong>#${order.id}</strong>.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
              <h3 style="margin-top: 0; color: #34495e;">Resumo do Cliente</h3>
              <p><strong>Nome:</strong> ${data.customerName || 'Não informado'}</p>
              <p><strong>E-mail:</strong> ${data.customerEmail || 'Não informado'}</p>
              <p><strong>Telefone:</strong> ${(data as any).customerPhone || 'Não informado'}</p>
            </div>

            <h3 style="color: #34495e;">Itens do Pedido</h3>
            ${itemsHtml}
            
            <h3 style="text-align: right; color: #2c3e50; margin-top: 15px;">Total do Pedido: ${totalFormatted}</h3>
            
            <p style="color: #7f8c8d; font-size: 12px; margin-top: 30px; text-align: center;">
              Notificação automática - Plataforma Hive Lord
            </p>
          </div>
        `;

        await this.sqsSender.sendMessage(process.env.EMAIL_QUEUE_URL || "", {
          to: adminEmail,
          subject: `[Hive Lord] Novo Pedido Recebido #${order.id}`,
          body: emailBody,
        });

        if (data.customerEmail) {
          await this.sqsSender.sendMessage(process.env.EMAIL_QUEUE_URL || "", {
            to: data.customerEmail,
            subject: `[Hive Lord] Seu pedido #${order.id} foi recebido!`,
            body: `<h1>Olá ${data.customerName || "Cliente"},</h1><p>Seu pedido #${order.id} foi recebido com sucesso em <b>nossa loja</b> e já está sendo processado.</p>`,
          });
        }
      }
    } catch (err) {
      Logger.error({ error: err, orderId: order.id }, "Failed to formulate/send order email event via SQS.");
    }

    return order;
  }
}