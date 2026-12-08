import { FormularioAuth } from "@/components/FormularioAuth";

export default function LoginPage() {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Iniciar sesión</h1>
      <FormularioAuth modo="login" />
    </main>
  );
}
