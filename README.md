# Cabeçuda Life

App Android para montar o prato, anotar a água, seguir receitas simples, se mexer em casa e marcar a semana. Sem balança e sem contagem de calorias.

## Baixar

**[Baixar o app](https://github.com/felypenegocios7/montou-comeu-bem/releases/latest/download/montou-comeu-bem.apk)** (Android 8 ou mais novo)

1. Abra o link no celular e espere baixar.
2. Abra o arquivo. O Android pede para permitir a instalação por essa fonte: permita e volte.
3. Toque em **Instalar**.

No iPhone, use a versão de navegador: https://montou-comeu-bem.vercel.app

## O que tem

- Prato em 3D montado com o que foi comido, com as gramas aproximadas ou a medida escrita
- Copo de água animado, total de ml e meta do dia
- Calendário que pinta cada dia de verde, amarelo ou vermelho
- 10 ideias para cada refeição e cardápio da semana
- Cronômetro da bicicleta e exercícios em casa
- Marcações da semana, registro de energia, sono e ânimo, e álbum de fotos
- Desafio de 30 dias sem doce e momento de reflexão
- Temas com desenhos próprios

O app não pede permissão de internet: tudo que a pessoa marca, escreve e fotografa fica só no aparelho. É um guia geral e não substitui nutricionista, médico ou psicólogo.

## Para mexer no código

A página fica em `src/main/assets/www`. `MainActivity.java` só abre essa página. Cada envio para a `main` monta o APK, testa em Android simulado e deixa o resultado na branch `montagem`. Para lançar: aumente `versionCode` e `versionName`, assine o APK e envie como `montou-comeu-bem.apk` na branch `lancamento`.

Os créditos das fotos estão no rodapé do app. Fonte Nunito sob a licença SIL Open Font License. Three.js sob a licença MIT.
