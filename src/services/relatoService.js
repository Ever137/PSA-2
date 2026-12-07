import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Relato, relatoConverter } from '../models/Relato';
import { prepararFotoBase64 } from './storageService';

const relatosRef = collection(db, 'Relatos').withConverter(relatoConverter);

export async function criarRelato(dadosRelato, fotoBase64 = null) {
  const fotoUrl = prepararFotoBase64(fotoBase64);
  const novoRelato = new Relato({
    ...dadosRelato,
    fotoUrl,
    criadoEm: new Date(),
  });
  const docRef = await addDoc(relatosRef, novoRelato);
  return docRef.id;
}

export async function listarRelatos() {
  const q = query(relatosRef, orderBy('criadoEm', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => docSnap.data());
}

export async function atualizarRelato(id, camposAtualizados) {
  const docRef = doc(db, 'Relatos', id);
  await updateDoc(docRef, camposAtualizados);
}

export async function excluirRelato(id) {
  const docRef = doc(db, 'Relatos', id);
  await deleteDoc(docRef);
}

export async function alternarConfirmacaoRelato(relatoId, uidUsuario, jaConfirmou) {
  const docRef = doc(db, 'Relatos', relatoId);
  await updateDoc(docRef, {
    confirmacoesUid: jaConfirmou ? arrayRemove(uidUsuario) : arrayUnion(uidUsuario),
  });
}