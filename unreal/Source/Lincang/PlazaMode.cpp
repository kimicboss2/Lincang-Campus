#include "PlazaMode.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/InputComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/DirectionalLight.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Engine/SkyLight.h"
#include "Components/SkyLightComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerStart.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Lincang, "Lincang");

ACampusWalker::ACampusWalker()
{
    GetCapsuleComponent()->InitCapsuleSize(34, 90);
    bUseControllerRotationYaw = true;
    UCameraComponent* Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Eyes"));
    Camera->SetupAttachment(GetCapsuleComponent());
    Camera->SetRelativeLocation(FVector(0, 0, 74));
    Camera->bUsePawnControlRotation = true;
    Camera->FieldOfView = 85;
    GetCharacterMovement()->MaxWalkSpeed = 165;
}

void ACampusWalker::Forward(float Value) { AddMovementInput(GetActorForwardVector(), Value); }
void ACampusWalker::Right(float Value) { AddMovementInput(GetActorRightVector(), Value); }
void ACampusWalker::Sprint() { GetCharacterMovement()->MaxWalkSpeed = 480; }
void ACampusWalker::Walk() { GetCharacterMovement()->MaxWalkSpeed = 165; }

void ACampusWalker::SetupPlayerInputComponent(UInputComponent* Input)
{
    Super::SetupPlayerInputComponent(Input);
    Input->BindAxis("North", this, &ACampusWalker::Forward);
    Input->BindAxis("East", this, &ACampusWalker::Right);
    Input->BindAxis("LookX", this, &APawn::AddControllerYawInput);
    Input->BindAxis("LookY", this, &APawn::AddControllerPitchInput);
    Input->BindAction("Sprint", IE_Pressed, this, &ACampusWalker::Sprint);
    Input->BindAction("Sprint", IE_Released, this, &ACampusWalker::Walk);
}

APlazaMode::APlazaMode()
{
    DefaultPawnClass = ACampusWalker::StaticClass();
}

void APlazaMode::InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage)
{
    Super::InitGame(MapName, Options, ErrorMessage);
    UWorld* World = GetWorld();
    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    UStaticMesh* Cylinder = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    UStaticMesh* Sphere = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!Cube || !Cylinder || !Sphere)
    {
        ErrorMessage = TEXT("Campus basic meshes missing");
        return;
    }

    TMap<uint32, UMaterialInstanceDynamic*> Palette;
    auto Place = [&](UStaticMesh* Mesh, int X, int Y, int Z, int D, int W, int H, uint32 RGB, bool Solid)
    {
        AStaticMeshActor* Actor = World->SpawnActor<AStaticMeshActor>();
        UStaticMeshComponent* Part = Actor->GetStaticMeshComponent();
        Part->SetMobility(EComponentMobility::Movable);
        Part->SetStaticMesh(Mesh);
        Part->SetCollisionEnabled(Solid ? ECollisionEnabled::QueryAndPhysics : ECollisionEnabled::NoCollision);
        Actor->SetActorTransform(FTransform(FRotator::ZeroRotator, FVector(X,Y,Z), FVector(D,W,H)/100.0));
        UMaterialInstanceDynamic*& Tint = Palette.FindOrAdd(RGB);
        if (!Tint)
        {
            Tint = UMaterialInstanceDynamic::Create(Cube->GetMaterial(0), this);
            const FColor Color((RGB >> 16) & 255, (RGB >> 8) & 255, RGB & 255);
            Tint->SetVectorParameterValue(TEXT("Color"), FLinearColor::FromSRGBColor(Color));
        }
        Part->SetMaterial(0, Tint);
    };
    auto StartAt = [World](int X, int Y)
    {
        World->SpawnActor<APlayerStart>(FVector(X,Y,105), FRotator::ZeroRotator);
    };
    #include "Plaza.inl"

    ADirectionalLight* Sun = World->SpawnActor<ADirectionalLight>(FVector(0,0,5000), FRotator(-42,35,0));
    Sun->GetLightComponent()->SetMobility(EComponentMobility::Movable);
    CastChecked<UDirectionalLightComponent>(Sun->GetLightComponent())->SetAtmosphereSunLight(true);
    World->SpawnActor<ASkyAtmosphere>();
    ASkyLight* Sky = World->SpawnActor<ASkyLight>();
    Sky->GetLightComponent()->SetMobility(EComponentMobility::Movable);
    Sky->GetLightComponent()->RecaptureSky();
}
