"use client";

import { useId, useState } from "react";

type Props = { name?: string; slug?: string };

function toSlug(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function AdminCategoryFields({ name: initialName = "", slug: initialSlug = "" }: Props) {
  const helpId = useId();
  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [slugWasEdited, setSlugWasEdited] = useState(Boolean(initialSlug));

  return (
    <>
      <label>Nombre
        <input name="name" value={name} onChange={(event) => {
          const nextName = event.target.value;
          setName(nextName);
          if (!slugWasEdited) setSlug(toSlug(nextName));
        }} maxLength={80} required placeholder="Ej.: Periféricos" />
      </label>
      <label>Identificador web (slug)
        <input name="slug" value={slug} onChange={(event) => {
          setSlugWasEdited(true);
          setSlug(toSlug(event.target.value));
        }} maxLength={100} required pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-describedby={helpId} placeholder="Se genera al escribir el nombre" />
        <small id={helpId}>Es una versión corta para direcciones web: “Periféricos” se convierte en “perifericos”. Puedes editarla.</small>
      </label>
    </>
  );
}
