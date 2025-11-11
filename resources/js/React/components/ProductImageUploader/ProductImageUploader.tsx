import * as React from "react";
import {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  ChangeEvent,
  Ref,
} from "react";
import { ProductModel } from "@app/js/app.types";

interface ProductImageUploaderProps {
  productModel: ProductModel;
}

export interface ProductImageUploaderRef {
  enabled: () => void;
  disabled: () => void;
}

type UploadState = "idle" | "loading" | "success" | "error" | "disabled";

const ProductImageUploader = forwardRef<
  ProductImageUploaderRef,
  ProductImageUploaderProps
>(
  (
    { productModel }: ProductImageUploaderProps,
    ref: Ref<ProductImageUploaderRef>
  ) => {
    const [state, setState] = useState<UploadState>("idle");
    const [message, setMessage] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
      enabled: () => setState("idle"),
      disabled: () => setState("disabled"),
    }));

    const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || state === "disabled") return;

      setState("loading");
      setMessage("");

      const formData = new FormData();
      formData.append("image", file);

      try {
        const response = await fetch(`/api/products/${productModel.id}/image`, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          setState("success");
          setMessage("Imagem enviada com sucesso!");
        } else {
          setState("error");
          setMessage("Erro ao enviar imagem");
        }
      } catch (error) {
        setState("error");
        setMessage("Erro de conexão");
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };

    const getAlertClass = () => {
      switch (state) {
        case "loading":
          return "alert-info";
        case "success":
          return "alert-success";
        case "error":
          return "alert-danger";
        case "disabled":
          return "alert-secondary";
        default:
          return "";
      }
    };

    return (
      <div className="mb-3">
        <label className="form-label">Imagem do Produto</label>
        <input
          ref={fileInputRef}
          type="file"
          className="form-control"
          accept="image/*"
          onChange={handleFileUpload}
          disabled={state === "loading" || state === "disabled"}
        />

        {state === "loading" && (
          <div className="alert alert-info mt-2 mb-0">
            <div className="d-flex align-items-center">
              <div
                className="spinner-border spinner-border-sm me-2"
                role="status"
              >
                <span className="visually-hidden">Carregando...</span>
              </div>
              Enviando imagem...
            </div>
          </div>
        )}

        {message && state !== "loading" && (
          <div className={`alert ${getAlertClass()} mt-2 mb-0`}>{message}</div>
        )}

        {state === "disabled" && !message && (
          <div className="alert alert-secondary mt-2 mb-0">
            Upload desabilitado
          </div>
        )}
      </div>
    );
  }
);

ProductImageUploader.displayName = "ProductImageUploader";

export default ProductImageUploader;
