// ============================================================
// db.js — Mini-framework IndexedDB
// Banco de dados local para salvar a data de nascimento
// ============================================================

const DB_NAME = "CaosDB";
const DB_VERSION = 1;
const STORE_NAME = "datas_nascimento";

let db = null;

/**
 * Abre (ou cria) o banco de dados IndexedDB.
 * Retorna uma Promise que resolve com a instância do banco.
 */
function abrirBanco() {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const bancoDB = event.target.result;
      if (!bancoDB.objectStoreNames.contains(STORE_NAME)) {
        const store = bancoDB.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("data_nascimento", "data_nascimento", { unique: false });
        store.createIndex("salvo_em", "salvo_em", { unique: false });
        console.log("[DB] Object store criada:", STORE_NAME);
      }
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      console.log("[DB] Banco aberto com sucesso:", DB_NAME);
      resolve(db);
    };

    request.onerror = (event) => {
      console.error("[DB] Erro ao abrir banco:", event.target.error);
      reject(event.target.error);
    };
  });
}

/**
 * Adiciona um registro de data de nascimento no banco.
 * @param {Object} registro - { data_nascimento: "DD/MM/AAAA", metodo: string }
 * @returns {Promise<number>} - ID do registro inserido
 */
function adicionarData(registro) {
  return abrirBanco().then((bancoDB) => {
    return new Promise((resolve, reject) => {
      const transaction = bancoDB.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);

      const objeto = {
        data_nascimento: registro.data_nascimento,
        metodo: registro.metodo || "desconhecido",
        salvo_em: new Date().toISOString(),
      };

      const request = store.add(objeto);

      request.onsuccess = (event) => {
        console.log("[DB] Data salva com ID:", event.target.result);
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        console.error("[DB] Erro ao salvar data:", event.target.error);
        reject(event.target.error);
      };
    });
  });
}

/**
 * Busca todos os registros salvos no banco.
 * @returns {Promise<Array>}
 */
function listarDatas() {
  return abrirBanco().then((bancoDB) => {
    return new Promise((resolve, reject) => {
      const transaction = bancoDB.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}

/**
 * Remove todos os registros do banco (para testes).
 * @returns {Promise<void>}
 */
function limparBanco() {
  return abrirBanco().then((bancoDB) => {
    return new Promise((resolve, reject) => {
      const transaction = bancoDB.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => {
        console.log("[DB] Banco limpo.");
        resolve();
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}
