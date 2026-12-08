import { FormularioAuth } from "@/components/FormularioAuth";

export default function RegistroPage() {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Crear cuenta</h1>
      <FormularioAuth modo="registro" />
    </main>
  );
}
