# Waldveld — Portfólio de Matheus H.P. Alves

Portfólio estático separado em HTML, CSS e JavaScript puros — sem build, sem npm e sem dependências externas. Funciona aberto diretamente do disco (`index.html`) e no GitHub Pages.

## Estrutura do projeto

```text
waldveld/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── artigos/
│   ├── open-ran-arquitetura-desagregada.html
│   ├── risco-credito-operacoes-saude.html
│   └── linux-ciberseguranca-checklist-base.html
├── img/
│   └── .gitkeep
├── .nojekyll
├── .gitignore
└── README.md
```

## Interatividade incluída (`js/main.js`)

- **Árvore de habilidades:** cartões das 4 áreas via `<details>` nativo com fechamento mútuo, clique fora e `Escape`; clique nos 7 nós de 2º e 3º nível abre o inspetor contextual com atalho e destaque no bloco de `#conteudos`; zoom por `Ctrl` + roda ou pinça, arrastar com mouse e duplo clique no fundo para centralizar.
- **Carrossel:** setas, indicadores, navegação por teclado, pausa no hover/foco e swipe no mobile.
- **Vídeos:** filtro por área + carregamento sob demanda via `youtube-nocookie.com`.
- **Cabeçalho:** ScrollSpy destacando a seção visível e menu mobile acessível.
- **Contato:** validação amigável, envio assíncrono via Formspree (ou fallback `mailto:`) e botão de copiar e-mail.

## Publicação no GitHub Pages

```powershell
git init
git add .
git commit -m "Estrutura inicial Waldveld"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

Ative em **Settings -> Pages -> Branch `main` / `/ (root)`**.
