#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "GameFramework/GameModeBase.h"
#include "PlazaMode.generated.h"

UCLASS()
class ACampusWalker : public ACharacter
{
    GENERATED_BODY()
public:
    ACampusWalker();
    virtual void SetupPlayerInputComponent(UInputComponent* Input) override;
private:
    void Forward(float Value);
    void Right(float Value);
    void Sprint();
    void Walk();
};

UCLASS()
class APlazaMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    APlazaMode();
    virtual void InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage) override;
};
