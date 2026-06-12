# FitLog – Diário de Treinos 💪

Aplicação web desenvolvida com **Vue.js 3 + Firebase** para registrar e gerenciar treinos de academia.

## Tecnologias

- Vue.js 3 (Composition API)
- Vite
- Vue Router 4
- Pinia (gerenciamento de estado)
- Firebase Authentication (e-mail/senha)
- Cloud Firestore (banco de dados)

## Funcionalidades

### Autenticação
- ✅ Cadastro de usuário com nome, e-mail e senha
- ✅ Login com e-mail e senha
- ✅ Logout
- ✅ Proteção de rotas (páginas protegidas)

### Treinos (CRUD completo)
- ✅ Inserir novo treino
- ✅ Consultar lista de treinos
- ✅ Atualizar treino existente
- ✅ Excluir treino

### Outras funcionalidades
- ✅ Dashboard com estatísticas (total de treinos, treinos na semana, streak, minutos)
- ✅ Histórico agrupado por mês
- ✅ Filtros por tipo, nível e busca por nome
- ✅ Interface responsiva (mobile e desktop)

## Como rodar

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar o Firebase

Edite o arquivo `src/firebase/config.js` e substitua pelas suas credenciais:

```js
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJECT.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJECT.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
}
```

### 3. Configurar o Firestore

No Console do Firebase:
- Vá em **Firestore Database → Criar banco de dados**
- Crie no modo **Produção** ou **Teste**
- Adicione a seguinte regra de segurança:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /treinos/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null;
    }
  }
}
```

### 4. Criar índice no Firestore

Acesse o Firestore e crie um índice composto na coleção `treinos`:
- Campo: `uid` (Ascendente)
- Campo: `criadoEm` (Descendente)

### 5. Rodar o projeto

```bash
npm run dev
```

Acesse: http://localhost:5173

## Estrutura do Projeto

```
src/
├── firebase/
│   └── config.js         # Configuração do Firebase
├── store/
│   ├── auth.js            # Store de autenticação (Pinia)
│   └── treinos.js         # Store de treinos (Pinia)
├── router/
│   └── index.js           # Rotas com guards de autenticação
├── views/
│   ├── LoginView.vue      # Página de login
│   ├── CadastroView.vue   # Página de cadastro
│   ├── DashboardView.vue  # Dashboard com estatísticas
│   ├── TreinosView.vue    # CRUD de treinos
│   └── HistoricoView.vue  # Histórico com filtros
├── components/
│   └── NavBar.vue         # Barra de navegação
├── App.vue
├── main.js
└── style.css
```
