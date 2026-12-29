# Bot de pedidos pelo WhatsApp

[English](README.md) · [Experimentar a demonstração](https://bibinprathap.github.io/whatsapp-chatbot/) · [Licença MIT](LICENSE)

O cliente escolhe produtos pelo número, monta o carrinho e informa o endereço de entrega. O bot usa Node.js e SQLite. A integração opcional com a OpenAI permite receber pedidos em texto livre. A conversa de exemplo está em inglês.

## Teste sem conectar o celular

Instale o Git, o Node.js 22 ou 24 e o npm. Execute os comandos abaixo no terminal.

```sh
git clone https://github.com/bibinprathap/whatsapp-chatbot.git
cd whatsapp-chatbot
npm ci
npm run demo
```

A demonstração usa um banco temporário e simula a compra de duas maçãs e um leite por R$ 18,00. Não envia mensagens nem exige chave de API. Para rodar os testes, use `npm test`.

## Conecte uma conta de teste

1. Execute `npm run dev`. No WhatsApp, abra **Dispositivos conectados → Conectar dispositivo** e escaneie o código QR. O Baileys usa uma integração não oficial com o WhatsApp.
2. De outra conta, envie `Oi` e depois `1` para abrir o cardápio.
3. Envie `2`, `2` e `1` em mensagens separadas. Envie `#` e um endereço fictício. Para cancelar antes de informar o endereço, envie `*`.
4. Informe a forma de pagamento sem enviar dados de cartão. O bot pausa para atendimento humano. A loja precisa confirmar a entrega e receber o pagamento.
5. Para encerrar, pressione Ctrl+C e desconecte o dispositivo no celular.

## Personalização e privacidade

Edite [o catálogo](src/menu.js) e [as taxas por bairro](src/stages/neighborhoods.js). O bot pode enviar lembretes de carrinhos abandonados após uma hora. Teste com uma conta dedicada.

Mantenha o QR, a pasta `tokens/`, o arquivo `.env` e os arquivos do SQLite em sigilo. O banco armazena identificadores, carrinhos, endereços e horários. O aplicativo registra eventos e erros genéricos. Não publique conversas ou dados de clientes em solicitações de suporte.

Para usar apenas o menu, deixe `OPENAI_API_KEY` em branco. Ao configurar uma chave no arquivo `.env`, o bot envia à OpenAI o cardápio e o texto completo das mensagens selecionadas para análise. Isso pode incluir dados pessoais e gerar custos.

Se o projeto foi útil, marque o [repositório com uma estrela](https://github.com/bibinprathap/whatsapp-chatbot).
