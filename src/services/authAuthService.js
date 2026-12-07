import { useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Usuario, usuarioConverter } from '../models/Usuario';

export function useAuthService() {
  const [usuarioAtual, setUsuarioAtual] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        const ref = doc(db, 'Usuarios', firebaseUser.uid).withConverter(usuarioConverter);
        const snap = await getDoc(ref);
        setUsuarioAtual(snap.exists() ? snap.data() : null);
      } else {
        setUsuarioAtual(null);
      }
      setCarregandoAuth(false);
    });
    return unsubscribe;
  }, []);

  const cadastrar = async ({ nome, email, senha, telefone, cep, bairro, cidade }) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const uid = userCredential.user.uid;

    const novoUsuario = new Usuario({ uid, nome, email, telefone, cep, bairro, cidade });
    const ref = doc(db, 'Usuarios', uid).withConverter(usuarioConverter);
    await setDoc(ref, novoUsuario);

    await sendEmailVerification(userCredential.user);
    await signOut(auth);
  };

  const login = async (email, senha) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, senha);

    if (!userCredential.user.emailVerified) {
      await signOut(auth);
      throw new Error('Verificação de e-mail pendente. Acesse sua caixa de entrada antes de entrar.');
    }

    const ref = doc(db, 'Usuarios', userCredential.user.uid).withConverter(usuarioConverter);
    const snap = await getDoc(ref);
    const perfil = snap.data();
    setUsuarioAtual(perfil);
    return perfil;
  };

  const recuperarSenha = async (email) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUsuarioAtual(null);
  };

  return { usuarioAtual, carregandoAuth, cadastrar, login, recuperarSenha, logout };
}