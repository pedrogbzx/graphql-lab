import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const vaults = [
  {
    id: "VAULT-001",
    flag: "FLAG{GRAPHQL_NESTED_IDOR_ADMIN_ACCESS}"
  },
  {
    id: "VAULT-002",
    flag: "No flag here"
  },
  {
    id: "VAULT-003",
    flag: "No flag here"
  }
];

const credentials = [
  {
    id: "CRED-001",
    username: "admin",
    password: "AdminSuperSecret2026!",
    lastChanged: "2026-06-01",
    vaultId: "VAULT-001"
  },
  {
    id: "CRED-002",
    username: "estudiante",
    password: "estudiante123",
    lastChanged: "2026-06-10",
    vaultId: "VAULT-002"
  },
  {
    id: "CRED-003",
    username: "hacker",
    password: "hacker123",
    lastChanged: "2026-06-15",
    vaultId: "VAULT-003"
  }
];

const profiles = [
  {
    id: "PROF-001",
    fullName: "Administrador Principal",
    department: "Security Operations",
    phone: "+51 999 000 111"
  },
  {
    id: "PROF-002",
    fullName: "Estudiante Demo",
    department: "Ingeniería de Sistemas",
    phone: "+51 999 000 222"
  },
  {
    id: "PROF-003",
    fullName: "Hacker Novato",
    department: "HackLab CTF",
    phone: "+51 999 000 333"
  }
];

const users = [
  {
    id: "1",
    name: "Admin",
    email: "admin@graphql-lab.local",
    role: "admin",
    profileId: "PROF-001",
    credentialId: "CRED-001"
  },
  {
    id: "2",
    name: "Estudiante",
    email: "estudiante@campushub.local",
    role: "student",
    profileId: "PROF-002",
    credentialId: "CRED-002"
  },
  {
    id: "3",
    name: "Hacker",
    email: "hacker@hacklab.local",
    role: "player",
    profileId: "PROF-003",
    credentialId: "CRED-003"
  }
];

const typeDefs = `#graphql
  type Vault {
    id: ID!
    flag: String!
  }

  type Credentials {
    id: ID!
    username: String!
    password: String!
    lastChanged: String!
    vault: Vault!
  }

  type Profile {
    id: ID!
    fullName: String!
    department: String!
    phone: String!
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
    profile: Profile!
    credentials: Credentials!
  }

  type Query {
    getUser(id: ID!): User
    getAllUsers: [User!]!
  }
`;

const resolvers = {
  User: {
    profile: parent => profiles.find(p => p.id === parent.profileId),
    credentials: parent => credentials.find(c => c.id === parent.credentialId)
  },

  Credentials: {
    vault: parent => vaults.find(v => v.id === parent.vaultId)
  },

  Query: {
    // IDOR intencional
    getUser: (_, { id }) => users.find(user => user.id === id),

    // Enumeración intencional
    getAllUsers: () => users
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  introspection: true
});

await server.start();

app.use("/graphql", expressMiddleware(server));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`GraphQL Lab running on http://localhost:${PORT}`);
});