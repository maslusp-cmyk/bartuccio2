# Bartuccio Consultoria — Site Institucional

Site estático em HTML, CSS e JavaScript puros (sem build, sem framework e sem dependências de servidor), preparado para rodar tanto em **servidor dedicado (Nginx/Apache)** quanto em **GitHub Pages** ou hospedagem estática equivalente.

## Estrutura de arquivos

```text
.
├── index.html                                           # Página inicial
├── 404.html                                             # Página de erro 404
├── privacidade/index.html                               # Política de Privacidade e LGPD
├── servicos/
│   ├── reestruturacao-de-empresas/index.html
│   ├── fluxo-de-caixa/index.html
│   ├── viabilidade-economica/index.html
│   ├── reducao-de-custos-e-processos/index.html
│   └── educacao-financeira-e-treinamentos/index.html
├── artigos/
│   ├── index.html                                       # Índice dos 6 artigos
│   ├── lucro-no-papel-caixa-no-vermelho/index.html
│   ├── margem-de-contribuicao-para-gestores/index.html
│   ├── como-a-diretoria-deve-acompanhar-o-fluxo-de-caixa/index.html
│   ├── mapa-crise-oportunidade-2027/index.html
│   ├── como-funciona-diagnostico-inicial/index.html
│   └── contabilidade-fiscal-vs-gestao-financeira/index.html
├── css/site.css                                         # Sistema visual (tema claro + azul-noite/dourado)
├── js/config.js                                         # Contatos e endpoint do formulário
├── js/site.js                                           # Tema, navegação, FAQ, WhatsApp e formulário
├── assets/images/                                       # WebP otimizados, logos SVG e og-bartuccio.jpg
├── robots.txt
├── sitemap.xml
└── manifest.webmanifest
```

> Arquivos de planejamento e imagens originais em alta resolução ficam em `_interno/` (listado no `.gitignore` para não subir para produção).

---

## Como visualizar localmente

Na raiz do projeto, inicie um servidor HTTP simples:

```bash
python -m http.server 8080
```

Abra no navegador:
- Padrão (respeita preferência do sistema ou escolha salva): `http://localhost:8080/`
- Prévia forçada no tema claro: `http://localhost:8080/?tema=claro`
- Prévia forçada no tema escuro (azul-noite e dourado): `http://localhost:8080/?tema=escuro`

Os parâmetros `?tema=claro` e `?tema=escuro` valem apenas para a página aberta (úteis para apresentações ao cliente) e não sobrescrevem a escolha salva pelo botão no cabeçalho.

---

## Como atualizar contatos e ativar o formulário

1. **Contatos:** atualize `js/config.js` (`whatsapp`, `phoneDisplay`, `phoneTel`, `email`) e sincronize os links de fallback no HTML (`tel:`, `mailto:` e `wa.me/`).
2. **Ativar envio real do formulário:**
   - **Em hospedagem estática / GitHub Pages:** crie um formulário no **Formspree** ou **Web3Forms** (ou um endpoint serverless próprio) e cole a URL pública em `window.BARTUCCIO_CONFIG.formEndpoint` dentro de `js/config.js`.
   - **Em servidor dedicado:** exponha um endpoint HTTPS próprio (ex.: `POST /api/contato`) que valide os campos, aplique *rate limit*, verifique o campo *honeypot* (`website` vazio) e envie o e-mail via SMTP/API com credenciais guardadas em variáveis de ambiente no servidor.
   - **Segurança:** nunca coloque senhas, chaves privadas ou tokens secretos em `js/config.js` nem no repositório.
   - Enquanto `formEndpoint` estiver vazio, o formulário **não simula sucesso**: ele valida os dados e oferece botões prontos de WhatsApp e e-mail já preenchidos com a mensagem.

---

## Hospedagem: GitHub Pages vs. Servidor Dedicado

Todos os caminhos internos (exceto `404.html`) são **relativos**, permitindo publicar em qualquer raiz ou subpasta.

### Nota sobre GitHub Pages em subpasta (`/bartuccio/`)
Como a `404.html` pode ser exibida em qualquer profundidade de URL, ela utiliza caminhos absolutos a partir de `/`. Se o site for publicado em um endereço de subpasta (como `https://usuario.github.io/bartuccio/`), ajuste os prefixos `/` na `404.html` para `/bartuccio/`. Em domínio próprio (`https://www.bartuccioconsultoria.com.br/`), não é necessário alterar nada.

### Recomendação para Servidor Dedicado (Nginx)
Em servidor próprio, recomenda-se servir o site via Nginx com certificado HTTPS (Let's Encrypt / Certbot), compressão Gzip/Brotli, cache longo para `/assets/` e página de erro 404 personalizada:

```nginx
server {
    listen 443 ssl http2;
    server_name www.bartuccioconsultoria.com.br bartuccioconsultoria.com.br;

    root /var/www/bartuccio;
    index index.html;

    # Certificados TLS gerenciados via Certbot / Let's Encrypt
    ssl_certificate     /etc/letsencrypt/live/bartuccioconsultoria.com.br/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/bartuccioconsultoria.com.br/privkey.pem;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml application/xml;

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ =404;
    }

    error_page 404 /404.html;
}
```
