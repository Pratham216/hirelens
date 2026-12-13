import { useState } from "react";
import { Button } from "../src/button";
import { Dropzone } from "../src/dropzone";
import { FilePicker } from "../src/file-picker";

export default {
  title: "Primitives/FilePicker",
  component: FilePicker,
};

export function PickerWithButton() {
  const [name, setName] = useState("No file chosen");
  return (
    <div className="flex flex-col gap-2">
      <FilePicker
        accept=".pdf"
        onChange={(event) => {
          const file = event.target.files?.[0];
          setName(file ? file.name : "No file chosen");
        }}
      >
        {({ openPicker }) => (
          <Button onClick={openPicker} type="button">
            Choose resume
          </Button>
        )}
      </FilePicker>
      <p className="text-fg-muted text-sm">{name}</p>
    </div>
  );
}

export function DropzoneBasic() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex w-96 flex-col gap-2">
      <Dropzone
        accept={{ "application/pdf": [".pdf"] }}
        className="rounded-xl border border-border border-dashed p-8 text-center text-fg-muted text-sm"
        onFiles={(files) => setCount(files.length)}
      >
        {({ isDragActive }) =>
          isDragActive ? "Drop the resume here" : "Drag a resume here"
        }
      </Dropzone>
      <p className="text-fg-muted text-sm">Accepted: {count}</p>
    </div>
  );
}
