# Link de avaliação no Google

A confirmação enviada à cliente e a tela de sucesso incluem um convite opcional para avaliar o SPA depois do atendimento.

Por padrão, o link abre a busca do SPA no Google Maps com o endereço de Guapimirim. Para abrir diretamente o formulário de avaliação, copie o link em **Perfil da Empresa no Google → Pedir avaliações** e configure `NEXT_PUBLIC_GOOGLE_REVIEW_URL` nas variáveis de ambiente da Vercel. Faça um novo deploy após alterar a variável, pois ela também é usada no navegador.

São aceitos links HTTPS de `search.google.com`, `www.google.com`, `g.page`, `maps.app.goo.gl` e `goo.gl`. Valores inválidos usam a busca padrão. Confira o destino com a conta do estabelecimento antes de divulgar o link.
