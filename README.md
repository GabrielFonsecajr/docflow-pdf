# DocFlow · Do PDF à ação

Projeto de portfólio para demonstrar processamento de documentos, automação de tarefas e integração opcional com IA generativa local.

## Como usar
Abra a página do projeto, importe um PDF textual (até 15 MB e 100 páginas) ou cole texto. O modo de demonstração usa um PDF fictício incluído. Escolha o tamanho do resumo, marque tarefas e exporte Markdown.

## Arquitetura
- JavaScript modular, HTML/CSS responsivo, sem backend ou API key.
- PDF.js 6.3.289 via CDN, carregado apenas na leitura de PDF. O arquivo é processado em memória no navegador.
- Resumo extrativo por ranking de grafo de similaridade (inspirado em TextRank), preservando frases e páginas. Checklist de trechos de ação por regras linguísticas, ou sugestões de revisão quando não há ações explícitas. Nenhuma tarefa é criada como obrigação sem revisão do usuário.
- Modo experimental de síntese generativa com `Summarizer` do navegador, somente em ambientes compatíveis; não afirma que todos os celulares suportam esse recurso. O resumo extrativo continua funcionando nesses casos.
- Exportação Markdown; os documentos e checkboxes não são persistidos nem enviados a um servidor.

## Limitações
PDFs escaneados exigem OCR externo; tabelas/colunas podem perder estrutura. O modo extrativo não é IA generativa. Em textos longos o ranking amostra frases distribuídas e deixa isso explícito; checklist tem limite de 12 itens. A síntese generativa é opcional e deve ser revisada. Não use como interpretação definitiva de documentos legais, financeiros ou outros críticos.

## Desenvolvimento
Sirva a pasta com um servidor HTTP local (por exemplo, `python -m http.server 8000`) e abra `http://localhost:8000`. Execute `node test.mjs` para testar o algoritmo principal.

Referências: [PDF.js](https://mozilla.github.io/pdf.js/examples/), [Summarizer API](https://developer.chrome.com/docs/ai/summarizer-api).
