# Relatório de melhoria da Lia

## Contexto e limites de atendimento

- [MultiWOZ-PT](https://github.com/NLP-CISUC/Dialog-State-Tracking-PT) inspirou o estado de conversa com serviço, profissional e data. Perguntas curtas como “E amanhã?” reutilizam o serviço anterior e preenchem a consulta de horários.
- [UFSCar](https://github.com/PLN-UFSCar/PLN-SC-2025-1-Proj-G10) inspirou a separação de saudações, reclamações e solicitações. Reclamações são encaminhadas aos canais da equipe.
- [CLINC150](https://github.com/clinc/oos-eval) inspirou os testes de perguntas fora do escopo. A Lia recusa assuntos externos reconhecidos e orienta sobre o que pode consultar.

Foram implementadas regras e perguntas de teste próprias em PT-BR. Os corpora desses três projetos não foram incorporados. A detecção de assuntos externos é limitada aos padrões reconhecidos e pode falhar em perguntas inéditas. A consulta de horários continua dependendo do Supabase e da ação da cliente.

## Adaptação do Amazon MASSIVE

Foram consultados exemplos do MASSIVE 1.0 em português de Portugal e adaptados padrões de consulta à agenda, saudação, contato e explicação de serviços para o português brasileiro. Os padrões estão em `app/lib/lia-massive-patterns.ts`, com referências aos IDs originais e atribuição em `docs/lia-massive-attribution.md`.

Os testes específicos estão em `app/lib/lia-massive-patterns.test.ts`. A suíte completa passou com 504 testes. Essa contagem mede testes automatizados e não uma taxa de acerto em conversas reais. Não houve treinamento de pesos nem importação do corpus completo.

## Escopo

Foi ampliada a lógica do chatbot existente, sem contratar uma LLM ou realizar treinamento de pesos. A Lia identifica intenções por regras em português, consulta o catálogo público do Supabase e mantém o contexto do último serviço para perguntas curtas. A agenda continua sendo consultada pelo formulário existente, sem criar reservas pelo chat.

## Antes e depois

As duas baterias contêm perguntas sintéticas com uma intenção esperada. A medida avalia a classificação da intenção, não a satisfação de clientes nem a qualidade de uma resposta gerada por LLM.

| Bateria | Antes | Depois |
| --- | --- | --- |
| Inicial | 33/75 (44%) | 75/75 (100%) |
| Segunda rodada | 18/47 (38,3%) | 47/47 (100%) |
| Total | 51/122 (41,8%) | 122/122 (100%) |

O resultado posterior foi medido nas mesmas perguntas usadas para verificar e ajustar as regras. Não representa precisão garantida em perguntas reais inéditas.

## Alterações

- Reconhecimento de saudações, agradecimentos, conta, contato, profissionais, funcionamento, pagamento, cancelamento, agendamento e dúvidas de cuidados.
- Identificação de serviços por nome, com tolerância limitada a erros de digitação e abreviações sem ambiguidade.
- Preço, duração, descrição e profissionais obtidos do catálogo público atual. Horário de funcionamento obtido das configurações públicas.
- Perguntas curtas como “E quanto custa?” recuperam o último serviço mencionado.
- Quando faltam dados, a Lia orienta a consultar o catálogo ou a equipe. Dúvidas sobre gravidez, alergias ou lesões recebem orientação cautelosa para avaliação profissional.

## Verificação

As baterias estão em `tests/lia-cases.ts` e `tests/lia-holdout.ts`. O teste `app/lib/lia-evaluation.test.ts` compara a lógica anterior com a atual e verifica respostas de catálogo e contexto. A segunda bateria também foi usada para corrigir uma falha, portanto não constitui validação independente.

## Limitações

O chatbot permanece baseado em regras locais. Perguntas ambíguas, assuntos inéditos e combinações complexas podem exigir esclarecimento ou atendimento humano. Os testes usam catálogo de exemplo e não medem a disponibilidade do Supabase em produção. As respostas não substituem avaliação clínica. As alterações precisam ser publicadas para chegar ao site em produção.
