import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { create, act } from "react-test-renderer";
import ts from "typescript";
import { readFileSync } from "node:fs";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const js = ts.transpileModule(readFileSync("Accounts.tsx", "utf8"), {
  compilerOptions: {
    jsx: ts.JsxEmit.React,
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText;
for (const kind of ["empresa", "trabalhador"])
  test("Percurso simulado de " + kind, async () => {
    const api = "https://turno.example";
    const email = "person@example.invalid";
    const password = "test-account-only";
    const user = { email, id: "person", user_metadata: {} };
    const session = { user, refresh_token: "mock" };
    const result = (data) => ({ data, error: null });
    let profile = null,
      confirmed,
      deleted = false,
      reset = false,
      requests = 0;
    const client = {
      auth: {
        onAuthStateChange: () => result({ subscription: { unsubscribe() {} } }),
        signUp: ({ options }) => {
          user.user_metadata = options.data;
          return result({ session: null });
        },
        getSession: () => result({ session }),
        getUser: () => result({ user }),
        signInWithPassword: () => result({ session }),
        verifyOtp: ({ type }) => {
          requests++;
          return result({ session });
        },
        resetPasswordForEmail: () => result({}),
        updateUser: (body) => {
          reset = body.password === password;
          return result({ user });
        },
      },
      from: () => ({
        select() {
          return this;
        },
        eq() {
          return this;
        },
        maybeSingle() {
          return result(profile);
        },
        insert(row) {
          profile = row;
          return result(null);
        },
        order() {
          return result([]);
        },
      }),
      functions: {
        invoke: (fn, { body }) => {
          deleted =
            fn === "delete-own-account" &&
            body.confirm === "ELIMINAR" &&
            body.password === password;
          return result({ deleted });
        },
      },
    };
    const mocks = {
      react: React,
      "react-native": {
        StyleSheet: { create: (x) => x },
        Alert: {
          alert: (_a, _b, buttons) => {
            confirmed = buttons?.[1].onPress;
          },
        },
        ...Object.fromEntries(
          ["Text", "View", "TextInput", "ScrollView", "Pressable"].map((x) => [
            x,
            x,
          ]),
        ),
      },
      "./auth": {
        api,
        client,
        remember: () => {},
        forget: () => {},
        restore: () => null,
      },
    };
    const exports = {};
    new Function("require", "exports", js)((name) => mocks[name], exports);
    let app;
    await act(async () => {
      app = create(React.createElement(exports.default));
    });
    const button = (label) =>
      app.root
        .findAllByType("Pressable")
        .find((x) => x.findByType("Text").children[0] === label);
    const tap = (label) =>
      act(async () => {
        const b = button(label);
        assert(b, label);
        assert(!b.props.disabled);
        await b.props.onPress();
      });
    const write = (label, value) =>
      act(async () =>
        app.root
          .findByProps({ accessibilityLabel: label })
          .props.onChangeText(value),
      );
    await tap("Criar conta");
    if (kind === "empresa") await tap("Empresa");
    await write(
      kind === "empresa" ? "Nome da empresa" : "Nome a apresentar",
      "Teste",
    );
    await write("E-mail", email);
    await write("Palavra-passe (mínimo 10 caracteres)", password);
    await tap("Criar conta");
    await write(
      "Ligação ou código do e-mail",
      "https://invalid.example/auth/v1/verify?token=abc&type=signup",
    );
    await tap("Confirmar");
    assert.equal(requests, 0);
    await write(
      "Ligação ou código do e-mail",
      api + "/auth/v1/verify?token=abc&type=signup",
    );
    await tap("Confirmar");
    await tap("Confirmar perfil");
    assert.equal(profile.kind, kind);
    assert.equal(!!button("Publicar oferta"), kind === "empresa");
    await tap("Terminar sessão");
    await tap("Esqueci-me da palavra-passe");
    await write("E-mail", email);
    await tap("Enviar e-mail");
    await write("Ligação ou código do e-mail", "12345678");
    await write("Nova palavra-passe (mínimo 10 caracteres)", password);
    await tap("Confirmar");
    assert(reset);
    await write("E-mail", email);
    await write("Palavra-passe", password);
    await tap("Entrar");
    await tap("Eliminar conta");
    await write("Palavra-passe atual", password);
    await tap("Eliminar a minha conta");
    assert(!deleted);
    await act(async () => confirmed());
    assert(deleted);
    assert(button("Entrar"));
    await act(async () => app.unmount());
  });
