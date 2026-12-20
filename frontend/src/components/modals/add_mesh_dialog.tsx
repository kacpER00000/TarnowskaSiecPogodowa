"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {CreateMeshRequest, meshesApi} from "@/src/api";
import {useState} from "react";

const AddMeshDialog = () => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);

    const queryClient = useQueryClient();

    const addMeshMutation = useMutation({
        mutationFn: (payload: CreateMeshRequest) => meshesApi.createMesh(payload),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["userMeshes"] }),
                queryClient.invalidateQueries({ queryKey: ["adminMeshes"] }),
                queryClient.invalidateQueries({ queryKey: ["meshes"] }),
                queryClient.invalidateQueries({ queryKey: ["searchMeshes"] }),
                queryClient.invalidateQueries({ queryKey: ["userStations"] }),
                queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
            ]);
            setName("");
            setDescription("");
            setOpen(false);
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !description.trim()) {
            setValidationError("Nazwa oraz opis są wymagane.");
            return;
        }
        setValidationError(null);
        addMeshMutation.mutate({
            name: name.trim(),
            description: description.trim(),
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={
                <Button
                    data-testid="open-mesh"
                    className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0"
                >
                    Dodaj mesh
                </Button>
            } />
            <DialogContent data-testid="opened-mesh-dialog" className="sm:max-w-sm">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Dodaj mesh</DialogTitle>
                    </DialogHeader>
                    <FieldGroup className="my-4">
                        <Field>
                            <Label htmlFor="name-1">Nazwa</Label>
                            <Input value={name} onChange={(e) => setName(e.target.value)} id="name-1" name="name" />
                        </Field>
                        <Field>
                            <Label htmlFor="description-1">Opis</Label>
                            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} id="description-1" name="description" />
                        </Field>
                    </FieldGroup>
                    {validationError && <p data-testid="validation-error" className="text-red-700">{validationError}</p>}
                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={addMeshMutation.isPending}
                            className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0"
                        >
                            {addMeshMutation.isPending ? "Dodawanie..." : "Dodaj mesh"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddMeshDialog;
