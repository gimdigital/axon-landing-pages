# AXON · landing pages BD

Implementação estática, sem dependências de framework. As páginas usam conteúdo no HTML e componentes visuais compartilhados.

## Rotas

- `/biopsia/magnum/`
- `/biopsia/vacuo/`
- `/marcadores/mama/`
- `/obrigado/` (acessível após confirmação de recebimento pelo endpoint)

Gere novamente as páginas com `python3 site/build.py`. Para uma prévia local, sirva a raiz deste diretório com qualquer servidor HTTP estático.

## Pendências da Axon antes da publicação

Os materiais oficiais recebidos em `Backgrounds/`, `Elementos Graficos/`, `Fontes/` e `Logotipo/` agora são usados nas páginas. Títulos usam AmpleSoftPro; textos corridos usam AvenirLTStd. Otimizei cópias de entrega para `assets/brand/` e preservei os originais. O gráfico `EG10` substitui a órbita na chamada final das três páginas. O diretório `sources/` continua vazio. Os novos arquivos não incluem fotos dos equipamentos BD; por isso, as áreas de imagem do produto permanecem marcadas para inclusão das fotos oficiais.

Configure `assets/config.js` com:

- endpoint seguro de leads. Deve aceitar POST JSON e responder `{ "accepted": true }` somente depois de confirmar o recebimento;
- número oficial do WhatsApp Business, no formato internacional com DDI e DDD;
- URL oficial da Política de Privacidade;
- domínio oficial do site para canonicals, sitemap, robots e compartilhamento;
- ID do contêiner GTM para instalar o snippet de produção.

Também faltam CNPJ, endereço, fotos oficiais dos produtos e URL da Política de Privacidade. Os links WhatsApp, política e formulário exibem um estado de configuração pendente até receberem destinos válidos. O formulário não registra sucesso nem mostra a página de agradecimento sem a confirmação explícita do endpoint.

### Integração do formulário

O navegador envia produto, página de entrada, referenciador, parâmetros UTM, `gclid`, `gbraid`, `wbraid` e `ref` disponíveis. O endpoint deve aplicar validação, proteção contra abuso, controles de acesso, retenção e tratamento LGPD no servidor. Nenhuma credencial fica no front-end. A página de agradecimento usa uma marca de sessão após resposta confirmada e não deve ser interpretada como conversão por visita direta.

### Mensuração

Após confirmação do endpoint, as páginas enviam `lead_form` ao `dataLayer` e aguardam o `eventCallback` do GTM (com timeout de 1,2 s) antes de redirecionar para `/obrigado?produto=...`. A página de obrigado valida a confirmação de sessão, é `noindex, nofollow`, não tem menu e monta a mensagem específica do WhatsApp para cada produto.

O código do evento e o mapeamento estão prontos. O snippet do GTM e suas tags não foram instalados porque o projeto ainda não contém o ID do contêiner nem acesso ao workspace GTM. No contêiner, configurar:

1. Acionador **Evento personalizado** com nome `lead_form`.
2. Variáveis da camada de dados, versão 2, para `name`, `email`, `phone`, `hospital_clinic`, `position`, `cnpj`, `state`, `product` e `needle`.
3. Variável **Dados fornecidos pelo usuário** do Google Ads com `email`, `phone` e `name` para conversões otimizadas.
4. Na tag de evento GA4, enviar somente `product`, `state`, `position` e `needle`. Não mapear `name`, `email`, `phone`, `hospital_clinic` ou `cnpj` para o GA4.

O evento usa `product: magnum | enspire | ultraclip`; no Magnum, `needle: menos_de_20 | 20_ou_mais`. O telefone é enviado ao `dataLayer` no formato E.164 com `+55`; `state` usa sigla UF. `position`, `cnpj` e os demais campos opcionais são strings vazias quando não preenchidos. Depois de informar o ID do contêiner, incluir o snippet GTM no `<head>` de todas as páginas e configurar as tags no contêiner.

## Itens para aprovação de conteúdo

O critério comercial do Magnum aparece como “mais de 20 agulhas/mês” e “20 ou mais” nas opções do campo do formulário. Confirmar se exatamente 20 unidades habilitam análise de comodato antes da publicação.

O domínio não foi fornecido, portanto os metadados canonical, sitemap e robots para indexação precisam ser configurados no deploy. As páginas incluem title, description e Open Graph específicos.
